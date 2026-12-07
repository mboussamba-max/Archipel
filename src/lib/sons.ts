/**
 * Archipel — l'identité sonore de la carte vivante.
 * © 2026 IDEAL Consulting.
 *
 * Tous les sons sont synthétisés en direct (Web Audio) : aucun fichier, aucun droit tiers.
 *  - point fort   : arpège majeur ascendant, clair et joyeux ;
 *  - risque       : battement de cœur grave puis motif mineur en suspens, tendu sans être anxiogène ;
 *  - vigilance    : deux notes neutres ;
 *  - lancement    : quinte montante ; réussite : petite fanfare majeure scintillante ;
 *  - ambiance     : nappe continue, sereine (majeure) ou tendue (mineure + pulsation),
 *                   qui glisse de l'une à l'autre selon l'état de l'entreprise.
 *
 * Les navigateurs n'autorisent le son qu'après un geste de l'utilisateur :
 * le moteur ne démarre qu'au premier toucher ou clic.
 */

export type Humeur = "serein" | "neutre" | "tendu";

/** Humeur globale : selon l'Indice et la part de risques. */
export function humeurDe(indice: number, risques: number, total: number): Humeur {
  const part = total ? risques / total : 0;
  if (indice >= 70 && part <= 0.25) return "serein";
  if (indice < 55 || part >= 0.5) return "tendu";
  return "neutre";
}

const NOTE = (n: string) => {
  // notation « La4 » anglo-saxonne simplifiée : C D E F G A B, dièse #, bémol b
  const m = /^([A-G])([#b]?)(\d)$/.exec(n);
  if (!m) throw new Error(`Note inconnue : ${n}`);
  const pos = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1] as "C"]! + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  return 440 * 2 ** ((pos + (Number(m[3]) - 4) * 12) / 12);
};
export const frequence = NOTE;

class MoteurSonore {
  private ctx: AudioContext | null = null;
  private maitre!: GainNode;
  private echo!: GainNode;
  private nappes: Partial<Record<Humeur, GainNode>> = {};
  private oscNappes: OscillatorNode[] = [];
  private pouls: ReturnType<typeof setInterval> | null = null;
  private humeur: Humeur = "neutre";
  private dernierSurvol = 0;
  actif = true;
  ambiance = false;

  /** Crée ou réveille le contexte audio ; à appeler depuis un geste de l'utilisateur. */
  private pret(): AudioContext | null {
    if (typeof window === "undefined") return null;
    try {
      if (!this.ctx) {
        const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new C();
        this.maitre = this.ctx.createGain();
        this.maitre.gain.value = 0.9;
        // petite réverbération : un bruit qui décroît, pour donner de l'espace
        const conv = this.ctx.createConvolver();
        const duree = 1.8, n = Math.floor(this.ctx.sampleRate * duree);
        const ir = this.ctx.createBuffer(2, n, this.ctx.sampleRate);
        for (let c = 0; c < 2; c++) {
          const d = ir.getChannelData(c);
          for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.6;
        }
        conv.buffer = ir;
        this.echo = this.ctx.createGain();
        this.echo.gain.value = 0.32;
        this.maitre.connect(this.ctx.destination);
        this.maitre.connect(conv).connect(this.echo).connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return this.ctx;
    } catch {
      return null; // pas de son disponible : l'outil reste pleinement utilisable
    }
  }

  private note(f: number, debut: number, duree: number, o: { type?: OscillatorType; volume?: number; attaque?: number; vers?: AudioNode; detune?: number } = {}) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = o.type ?? "sine";
    osc.frequency.value = f;
    if (o.detune) osc.detune.value = o.detune;
    const t = ctx.currentTime + debut, v = o.volume ?? 0.2, a = o.attaque ?? 0.012;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    osc.connect(g).connect(o.vers ?? this.maitre);
    osc.start(t);
    osc.stop(t + duree + 0.05);
  }

  /** Cloche douce : fondamentale + harmonique aiguë. */
  private cloche(n: string, debut: number, duree = 1.2, volume = 0.16) {
    this.note(NOTE(n), debut, duree, { type: "triangle", volume });
    this.note(NOTE(n) * 2, debut, duree * 0.6, { type: "sine", volume: volume * 0.35 });
  }

  /** Battement de cœur : deux coups graves rapprochés. */
  private coeur(debut: number, volume = 0.5) {
    const ctx = this.ctx!;
    for (const [dt, v] of [[0, volume], [0.22, volume * 0.7]] as const) {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      const t = ctx.currentTime + debut + dt;
      osc.frequency.setValueAtTime(78, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.18);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      osc.connect(g).connect(this.maitre);
      osc.start(t);
      osc.stop(t + 0.3);
    }
  }

  // ——— Signatures sonores ———

  force() {
    if (!this.actif || !this.pret()) return;
    ["C5", "E5", "G5", "C6"].forEach((n, i) => this.cloche(n, i * 0.09, 1.3, 0.14));
    this.note(NOTE("C4"), 0, 1.4, { volume: 0.08, attaque: 0.08 });
    this.note(NOTE("G4"), 0, 1.4, { volume: 0.06, attaque: 0.08 });
  }

  risque() {
    if (!this.actif || !this.pret()) return;
    this.coeur(0, 0.45);
    // nappe en suspens : seconde mineure grave, légèrement désaccordée
    this.note(NOTE("A3"), 0.05, 2.2, { type: "sawtooth", volume: 0.035, attaque: 0.4, detune: -6 });
    this.note(NOTE("Bb3"), 0.05, 2.2, { type: "sawtooth", volume: 0.03, attaque: 0.4, detune: 5 });
    // motif mineur descendant, laissé sans résolution
    ["E5", "Eb5", "C5"].forEach((n, i) => this.note(NOTE(n), 0.35 + i * 0.26, 0.9, { type: "triangle", volume: 0.1 }));
  }

  vigilance() {
    if (!this.actif || !this.pret()) return;
    this.cloche("G4", 0, 0.9, 0.1);
    this.cloche("D5", 0.14, 0.9, 0.08);
  }

  lancement() {
    if (!this.actif || !this.pret()) return;
    this.note(NOTE("G4"), 0, 0.35, { type: "triangle", volume: 0.14 });
    this.note(NOTE("D5"), 0.1, 0.6, { type: "triangle", volume: 0.16 });
  }

  reussite() {
    if (!this.actif || !this.pret()) return;
    ["C5", "E5", "G5"].forEach((n, i) => this.cloche(n, i * 0.08, 1.6, 0.14));
    ["C4", "E4", "G4", "C5"].forEach((n) => this.note(NOTE(n), 0.3, 2.2, { volume: 0.06, attaque: 0.05 }));
    ["E6", "G6", "C7", "G6", "C7"].forEach((n, i) => this.note(NOTE(n), 0.45 + i * 0.07, 0.4, { volume: 0.05 }));
  }

  /** À l'entrée dans une sphère (survol ou toucher) ; le survol est limité pour ne pas saturer. */
  sphere(etat: "force" | "vigilance" | "risque" | "inconnu", survol = false) {
    if (survol) {
      if (!this.ctx || performance.now() - this.dernierSurvol < 450) return; // pas de son avant un premier geste
      this.dernierSurvol = performance.now();
    }
    if (etat === "force") this.force();
    else if (etat === "risque") this.risque();
    else if (etat === "vigilance") this.vigilance();
  }

  // ——— Ambiance continue ———

  private demarrerNappes() {
    const ctx = this.ctx!;
    const accords: Record<Humeur, string[]> = {
      serein: ["C3", "G3", "E4", "B4", "D5"],   // do majeur 9 : lumineux
      neutre: ["F3", "C4", "A4", "E5"],         // fa majeur 7 : calme, ouvert
      tendu: ["A2", "E3", "C4", "F4"],          // la mineur, sixte mineure : en suspens
    };
    for (const h of Object.keys(accords) as Humeur[]) {
      const g = ctx.createGain();
      g.gain.value = 0.0001;
      g.connect(this.maitre);
      this.nappes[h] = g;
      accords[h].forEach((n, i) => {
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator(), prof = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = NOTE(n);
        lfo.frequency.value = 0.08 + i * 0.03; // respiration lente
        prof.gain.value = 1.5;
        lfo.connect(prof).connect(osc.detune);
        const v = ctx.createGain();
        v.gain.value = 0.05 / (1 + i * 0.25);
        osc.connect(v).connect(g);
        osc.start();
        lfo.start();
        this.oscNappes.push(osc, lfo);
      });
    }
  }

  basculerAmbiance(on: boolean) {
    this.ambiance = on;
    if (on) {
      if (!this.pret()) return;
      if (!this.oscNappes.length) this.demarrerNappes();
      this.appliquerHumeur(this.humeur, true);
    } else {
      this.arreterPouls();
      const ctx = this.ctx;
      if (ctx) for (const g of Object.values(this.nappes)) g?.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4);
    }
  }

  private arreterPouls() {
    if (this.pouls) clearInterval(this.pouls);
    this.pouls = null;
  }

  /** Fondu de 2 secondes vers la nappe de l'humeur ; pouls cardiaque lent quand c'est tendu. */
  appliquerHumeur(h: Humeur, force = false) {
    if (h === this.humeur && !force) return;
    this.humeur = h;
    const ctx = this.ctx;
    if (!this.ambiance || !ctx || !this.oscNappes.length) return;
    for (const [nom, g] of Object.entries(this.nappes)) {
      g?.gain.setTargetAtTime(nom === h ? 1 : 0.0001, ctx.currentTime, 0.7);
    }
    this.arreterPouls();
    if (h === "tendu" && this.actif) this.pouls = setInterval(() => this.ambiance && this.coeur(0, 0.22), 2600);
  }

  couper(on: boolean) {
    this.actif = on;
    const ctx = this.ctx;
    if (ctx) this.maitre.gain.setTargetAtTime(on ? 0.9 : 0.0001, ctx.currentTime, 0.1);
    if (!on) this.arreterPouls();
    else if (this.ambiance) this.appliquerHumeur(this.humeur, true);
  }
}

/** Un seul moteur pour toute la page. */
export const son = new MoteurSonore();
