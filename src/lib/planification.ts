/**
 * Archipel — moteur de planification des projets.
 * © 2026 IDEAL Consulting.
 *
 * À partir d'un modèle de projet (tâches, poids relatifs, dépendances) et des
 * dates de début et de fin fixées par le chef de projet, Archipel :
 *  - répartit les tâches sur les jours ouvrés (lundi → vendredi) ;
 *  - respecte les dépendances (une tâche démarre quand ses prérequis finissent) ;
 *  - calcule l'échéance de chaque tâche, les retards et l'avancement global.
 *
 * Les dates sont des chaînes ISO « AAAA-MM-JJ », manipulées en UTC pour éviter
 * tout décalage de fuseau horaire.
 */

export type Statut = "a_faire" | "en_cours" | "fait";

export interface TacheModele {
  id: string;
  titre: string;
  phase: string;
  /** Durée relative (unités libres). 0 = jalon. */
  poids: number;
  /** Identifiants des tâches qui doivent être terminées avant. */
  apres?: string[];
  /** Rôle attendu, pour proposer un responsable. */
  role?: string;
}

export interface TachePlanifiee extends TacheModele {
  debut: string;
  echeance: string;
  jalon: boolean;
}

export const STATUTS: Record<Statut, string> = {
  a_faire: "À faire",
  en_cours: "En cours",
  fait: "Fait",
};

// ——— Dates ———

const JOUR = 86_400_000;
export const versDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
export const versIso = (d: Date) => d.toISOString().slice(0, 10);
const estOuvre = (d: Date) => d.getUTCDay() !== 0 && d.getUTCDay() !== 6;

/** Jours ouvrés entre deux dates incluses. */
export function joursOuvres(debut: string, fin: string): string[] {
  const jours: string[] = [];
  for (let t = versDate(debut).getTime(); t <= versDate(fin).getTime(); t += JOUR) {
    const d = new Date(t);
    if (estOuvre(d)) jours.push(versIso(d));
  }
  return jours;
}

/** Date du jour au format ISO, selon l'horloge locale (pas en UTC). */
export function aujourdhui(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// ——— Planification ———

export class ErreurPlanification extends Error {}

/** Ordre topologique : chaque tâche après ses prérequis. Détecte les cycles. */
function ordonner(taches: TacheModele[]): TacheModele[] {
  const parId = new Map(taches.map((t) => [t.id, t]));
  const ordre: TacheModele[] = [];
  const etat = new Map<string, "en_cours" | "fait">();
  const visiter = (t: TacheModele) => {
    if (etat.get(t.id) === "fait") return;
    if (etat.get(t.id) === "en_cours") throw new ErreurPlanification(`Dépendance circulaire sur « ${t.titre} »`);
    etat.set(t.id, "en_cours");
    for (const id of t.apres ?? []) {
      const p = parId.get(id);
      if (!p) throw new ErreurPlanification(`Prérequis inconnu « ${id} » pour « ${t.titre} »`);
      visiter(p);
    }
    etat.set(t.id, "fait");
    ordre.push(t);
  };
  taches.forEach(visiter);
  return ordre;
}

/**
 * Répartit les tâches entre `debut` et `fin`.
 * Le chemin le plus long du modèle occupe exactement la fenêtre de jours ouvrés ;
 * chaque tâche non jalon dure au moins un jour ouvré.
 */
export function planifier(modele: TacheModele[], debut: string, fin: string): TachePlanifiee[] {
  if (versDate(fin) < versDate(debut)) throw new ErreurPlanification("La date de fin précède la date de début");
  const jours = joursOuvres(debut, fin);
  if (jours.length === 0) throw new ErreurPlanification("Aucun jour ouvré entre les deux dates");

  // 1. Dates au plus tôt, en unités de poids
  const ordre = ordonner(modele);
  const fins = new Map<string, number>();
  const debuts = new Map<string, number>();
  for (const t of ordre) {
    const d = Math.max(0, ...(t.apres ?? []).map((id) => fins.get(id)!));
    debuts.set(t.id, d);
    fins.set(t.id, d + Math.max(0, t.poids));
  }
  const total = Math.max(...fins.values()) || 1;

  // 2. Conversion en jours ouvrés (indices 0 … n-1)
  const n = jours.length;
  const indice = (u: number) => Math.min(n - 1, Math.max(0, Math.floor((u / total) * n)));
  const finIndice = new Map<string, number>();
  const resultat = new Map<string, TachePlanifiee>();

  for (const t of ordre) {
    const jalon = t.poids <= 0;
    const prerequis = Math.max(-1, ...(t.apres ?? []).map((id) => finIndice.get(id)!));
    // une tâche commence le jour ouvré suivant la fin de ses prérequis ; un jalon tombe le jour même
    const i0 = Math.min(n - 1, Math.max(indice(debuts.get(t.id)!), jalon ? Math.max(prerequis, 0) : prerequis + 1));
    const i1 = jalon ? i0 : Math.min(n - 1, Math.max(i0, Math.ceil((fins.get(t.id)! / total) * n) - 1));
    finIndice.set(t.id, i1);
    resultat.set(t.id, { ...t, jalon, debut: jours[i0], echeance: jours[i1] });
  }
  // restitué dans l'ordre du modèle, pour l'affichage
  return modele.map((t) => resultat.get(t.id)!);
}

// ——— Suivi ———

export interface Suivi {
  statut: Statut;
  responsable?: string;
}

export function enRetard(t: TachePlanifiee, statut: Statut, jour: string): boolean {
  return statut !== "fait" && t.echeance < jour;
}

/** Avancement pondéré par les poids : une tâche en cours compte pour moitié. */
export function avancement(taches: TachePlanifiee[], suivi: Record<string, Suivi>): number {
  const poids = taches.reduce((s, t) => s + Math.max(t.poids, 0), 0);
  if (poids === 0) return 0;
  const fait = taches.reduce((s, t) => {
    const st = suivi[t.id]?.statut ?? "a_faire";
    return s + Math.max(t.poids, 0) * (st === "fait" ? 1 : st === "en_cours" ? 0.5 : 0);
  }, 0);
  return Math.round((fait / poids) * 100);
}

/** Prochaine échéance non terminée, à partir d'aujourd'hui. */
export function prochaineEcheance(taches: TachePlanifiee[], suivi: Record<string, Suivi>, jour: string) {
  return taches
    .filter((t) => (suivi[t.id]?.statut ?? "a_faire") !== "fait" && t.echeance >= jour)
    .sort((a, b) => a.echeance.localeCompare(b.echeance))[0];
}

export function joursRestants(fin: string, jour: string): number {
  return Math.round((versDate(fin).getTime() - versDate(jour).getTime()) / JOUR);
}

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
/** « 7 déc. » ou « 7 déc. 2026 » */
export function dateCourte(iso: string, annee = false): string {
  const [a, m, j] = iso.split("-").map(Number);
  return `${j} ${MOIS.at(m - 1)}${annee ? ` ${a}` : ""}`;
}
