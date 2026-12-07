"use client";

/**
 * Carte vivante : l'entreprise vue comme un réseau neuronal que l'on pilote.
 * © 2026 IDEAL Consulting.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { REPONSES_DEMO } from "@/data/demo";
import {
  LIBELLE_ETAT,
  SYNAPSES,
  construireCerveau,
  gainPotentiel,
  pouls,
  simuler,
  type Etat,
  type Neurone,
} from "@/lib/cerveau";
import type { Reponses } from "@/lib/indice";
import { STATUTS, aujourdhui, dateCourte, enRetard, type Statut } from "@/lib/planification";
import {
  PLAN,
  aUnDiagnostic,
  actionDuPoint,
  changerAction,
  ecouter,
  enregistrerProjet,
  lireProjet,
  planDe,
  reponsesVivantes,
  type EtatProjet,
} from "@/lib/projetStore";
import { ILES, PHARES, type Ile } from "@/lib/referentiel";
import { humeurDe, son } from "@/lib/sons";

// ——— Couleurs : vert pour les forces, lumière chaude pour les risques ———
const COULEUR: Record<Etat, string> = { force: "#3ddc97", vigilance: "#6baed5", risque: "#ff7a59", inconnu: "#7d8aa8" };
const ORDRE_ILES: Ile[] = ["boussole", "recif", "cartographe"];

type Pt = { x: number; y: number };
interface Disposition { w: number; h: number; noyau: Pt; lobes: Record<Ile, Pt>; rayon: number }

const LARGE: Disposition = { w: 1000, h: 680, noyau: { x: 500, y: 330 }, lobes: { boussole: { x: 255, y: 200 }, recif: { x: 745, y: 200 }, cartographe: { x: 500, y: 500 } }, rayon: 128 };
/** Sur téléphone : une colonne vertébrale, le noyau en haut et les trois lobes empilés. */
const HAUT: Disposition = { w: 400, h: 1010, noyau: { x: 200, y: 100 }, lobes: { boussole: { x: 200, y: 345 }, recif: { x: 200, y: 600 }, cartographe: { x: 200, y: 855 } }, rayon: 0 };
const GRILLE_HAUT: Pt[] = [{ x: -110, y: -72 }, { x: 110, y: -72 }, { x: -110, y: 72 }, { x: 110, y: 72 }];

/** Neurones disposés en éventail autour de leur lobe, tournés vers l'extérieur. */
function placer(d: Disposition, neurones: Neurone[]) {
  const pos: Record<string, Pt> = {};
  if (d === HAUT) {
    for (const ile of ORDRE_ILES) {
      neurones.filter((n) => n.ile === ile).forEach((n, i) => {
        const g = GRILLE_HAUT[i % 4];
        pos[n.id] = { x: d.lobes[ile].x + g.x, y: d.lobes[ile].y + g.y };
      });
    }
    return pos;
  }
  for (const ile of ORDRE_ILES) {
    const centre = d.lobes[ile];
    const dir = Math.atan2(centre.y - d.noyau.y, centre.x - d.noyau.x);
    const groupe = neurones.filter((n) => n.ile === ile);
    const ecart = (Math.PI / 180) * (d === HAUT ? 44 : 48);
    groupe.forEach((n, i) => {
      const a = dir + (i - (groupe.length - 1) / 2) * ecart;
      pos[n.id] = { x: centre.x + Math.cos(a) * d.rayon, y: centre.y + Math.sin(a) * d.rayon };
    });
  }
  return pos;
}

const courbe = (a: Pt, b: Pt, flexion = 0.18) => {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const nx = -(b.y - a.y) * flexion, ny = (b.x - a.x) * flexion;
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
};

export function CarteVivante() {
  const [etat, setEtat] = useState<EtatProjet | null>(null);
  const [jour, setJour] = useState("");
  const [simulees, setSimulees] = useState<Set<string>>(new Set());
  const [choix, setChoix] = useState<string | null>(null);
  const [filtre, setFiltre] = useState<"tout" | "force" | "risque">("tout");
  const [haut, setHaut] = useState(false);
  const [calme, setCalme] = useState(false);
  const [tic, setTic] = useState(0);
  const [message, setMessage] = useState("");
  const [diagnostique, setDiagnostique] = useState(true);
  const [sonActif, setSonActif] = useState(true);
  const [ambiance, setAmbiance] = useState(false);
  const boite = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const j = aujourdhui();
    setJour(j);
    setEtat(lireProjet(PLAN, j));
    setDiagnostique(aUnDiagnostic());
    setCalme(matchMedia("(prefers-reduced-motion: reduce)").matches);
    try {
      const pref = localStorage.getItem("archipel.son");
      if (pref === "off") { setSonActif(false); son.couper(false); }
    } catch { /* préférence indisponible */ }
    const arret = ecouter(() => { setEtat(lireProjet(PLAN, j)); setDiagnostique(aUnDiagnostic()); });
    const minuterie = setInterval(() => setTic((t) => t + 1), 3800);
    const el = boite.current;
    const ro = el ? new ResizeObserver(() => setHaut(el.clientWidth < 640)) : null;
    if (el && ro) ro.observe(el);
    return () => { arret(); clearInterval(minuterie); ro?.disconnect(); };
  }, []);

  const reponses = useMemo<Reponses>(() => (etat ? reponsesVivantes(etat) : REPONSES_DEMO), [etat]);
  const taches = useMemo(() => (etat ? planDe(etat).taches : []), [etat]);
  const actionDe = (id: string) => (etat ? actionDuPoint(etat, taches, id) : null);
  const enCours = new Set(taches.filter((t) => etat?.statuts[t.id] === "en_cours").map((t) => t.id.slice(2)));

  /** Toute action prise sur la carte est enregistrée dans le plan et prévient les autres écrans. */
  const agir = (questionId: string, p: { statut?: Statut; responsableId?: string }, texte?: string) => {
    if (!etat) return;
    const suivant = changerAction(etat, questionId, p);
    setEtat(suivant);
    enregistrerProjet(suivant);
    if (texte) setMessage(texte);
    if (p.statut === "fait") son.reussite();
    else if (p.statut === "en_cours") son.lancement();
  };
  const lancerSimulees = () => {
    if (!etat) return;
    let suivant = etat;
    for (const id of simulees) if (actionDe(id)?.statut === "a_faire") suivant = changerAction(suivant, id, { statut: "en_cours" });
    setEtat(suivant);
    enregistrerProjet(suivant);
    son.lancement();
    setMessage(`${simulees.size} action${simulees.size > 1 ? "s lancées" : " lancée"} : elles sont dans le plan, avec leurs responsables et échéances.`);
    setSimulees(new Set());
  };

  const reel = useMemo(() => construireCerveau(reponses), [reponses]);
  const projete = useMemo(() => construireCerveau(simuler(reponses, simulees)), [reponses, simulees]);
  const d = haut ? HAUT : LARGE;
  const pos = useMemo(() => placer(d, projete.neurones), [d, projete.neurones]);
  const signaux = useMemo(() => pouls(reel), [reel]);
  const signal = signaux.length ? signaux[tic % signaux.length] : null;

  const sel = projete.neurones.find((n) => n.id === choix) ?? null;
  const selReel = reel.neurones.find((n) => n.id === choix) ?? null;
  const delta = projete.indice.global - reel.indice.global;
  const compte = (e: Etat) => projete.neurones.filter((n) => n.etat === e).length;
  const visible = (n: Neurone) => filtre === "tout" || n.etat === filtre;

  // l'ambiance suit l'état de l'entreprise, simulation comprise
  const humeur = humeurDe(projete.indice.global, compte("risque"), projete.neurones.length);
  useEffect(() => son.appliquerHumeur(humeur), [humeur]);

  const changerSon = () => {
    const on = !sonActif;
    setSonActif(on);
    son.couper(on);
    try { localStorage.setItem("archipel.son", on ? "on" : "off"); } catch { /* préférence non gardée */ }
    if (on) son.vigilance();
  };
  const changerAmbiance = () => {
    const on = !ambiance;
    setAmbiance(on);
    son.basculerAmbiance(on);
  };

  /** Entrer dans une sphère : son de son état ; sur téléphone, on descend au panneau pour agir. */
  const choisir = (id: string) => {
    const n = projete.neurones.find((x) => x.id === id);
    if (n) son.sphere(n.etat);
    setChoix(id);
    if (haut) requestAnimationFrame(() => document.getElementById("cv-panneau")?.scrollIntoView({ behavior: calme ? "auto" : "smooth", block: "start" }));
  };

  const basculer = (id: string) => {
    if (!simulees.has(id)) son.force(); // le point simulé passe au vert : on l'entend
    setSimulees((s) => { const x = new Set(s); if (x.has(id)) x.delete(id); else x.add(id); return x; });
  };

  // ——— liens : noyau → lobes, lobes → neurones, synapses ———
  const liens: { cle: string; d: string; couleur: string; fort: boolean; vitesse: number }[] = [];
  for (const ile of ORDRE_ILES) {
    const etatIle = projete.indice.iles[ile].score < 50 ? "risque" : projete.indice.iles[ile].score < 70 ? "vigilance" : "force";
    const flexion = haut ? [0, 0.32, -0.3][ORDRE_ILES.indexOf(ile)] : 0.08;
    liens.push({ cle: `n-${ile}`, d: courbe(d.noyau, d.lobes[ile], flexion), couleur: COULEUR[etatIle], fort: true, vitesse: 2.6 });
  }
  for (const n of projete.neurones) {
    liens.push({ cle: `l-${n.id}`, d: courbe(d.lobes[n.ile], pos[n.id], 0.12), couleur: COULEUR[n.etat], fort: false, vitesse: n.etat === "risque" ? 1.6 : 3.2 });
  }
  for (const [a, b] of SYNAPSES) {
    const na = projete.neurones.find((n) => n.id === a)!, nb = projete.neurones.find((n) => n.id === b)!;
    const risque = na.etat === "risque" || nb.etat === "risque";
    liens.push({ cle: `s-${a}-${b}`, d: courbe(pos[a], pos[b], 0.28), couleur: risque ? COULEUR.risque : COULEUR.force, fort: false, vitesse: risque ? 2.2 : 4 });
  }

  return (
    <section className="overflow-hidden rounded-3xl bg-abysse text-papier shadow-[0_30px_80px_-40px_rgba(10,22,64,0.9)]">
      <style>{`
        @keyframes respire { 0%,100% { opacity:.35; transform:scale(1) } 50% { opacity:.9; transform:scale(1.25) } }
        @keyframes alerte { 0%,100% { opacity:.25; transform:scale(.9) } 50% { opacity:1; transform:scale(1.55) } }
        @keyframes coeur { 0%,100% { opacity:.25; transform:scale(1) } 40% { opacity:.6; transform:scale(1.12) } }
        .halo { transform-box: fill-box; transform-origin: center; }
        .halo-force { animation: respire 4.5s ease-in-out infinite; }
        .halo-risque { animation: alerte 1.6s ease-in-out infinite; }
        .halo-coeur { animation: coeur 2.4s ease-in-out infinite; }
        @keyframes tourne { to { transform: rotate(360deg) } }
        .anneau { transform-box: fill-box; transform-origin: center; animation: tourne 6s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .halo, .anneau { animation: none !important; } }
      `}</style>

      {/* Barre de pilotage */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-7">
        <div>
          <p className="text-xs font-bold tracking-[0.08em] text-ciel uppercase">Carte vivante</p>
          <p className="text-lg font-bold">Le système nerveux de votre entreprise</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={changerSon} aria-pressed={sonActif} aria-label={sonActif ? "Couper le son" : "Activer le son"} title={sonActif ? "Couper le son" : "Activer le son"}
            className={`flex size-11 items-center justify-center rounded-full transition ${sonActif ? "bg-white/15 text-papier" : "bg-white/5 text-clair-doux"}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5 6 9H3v6h3l5 4V5z" />
              {sonActif ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /> : <path d="m16 9 6 6m0-6-6 6" />}
            </svg>
          </button>
          <button type="button" onClick={changerAmbiance} aria-pressed={ambiance} disabled={!sonActif}
            className={`flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition disabled:opacity-40 ${ambiance ? "bg-[#3ddc97] text-abysse" : "bg-white/10 text-clair-doux hover:bg-white/20"}`}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
            </svg>
            Ambiance{ambiance ? ` · ${humeur === "serein" ? "sereine" : humeur === "tendu" ? "tendue" : "calme"}` : ""}
          </button>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer les points">
          {([["tout", "Tout"], ["force", `Forces · ${compte("force")}`], ["risque", `Risques · ${compte("risque")}`]] as const).map(([v, l]) => (
            <button key={v} type="button" onClick={() => setFiltre(v)} aria-pressed={filtre === v}
              className={`min-h-11 rounded-full px-4 text-sm font-semibold transition ${filtre === v ? "bg-papier text-marine" : "bg-white/10 text-clair-doux hover:bg-white/20"}`}>
              {l}
            </button>
          ))}
        </div>
        </div>
      </div>

      <div className="flex flex-wrap">
        {/* La carte */}
        <div ref={boite} className="relative min-w-0 flex-[999_1_560px]">
          <svg viewBox={`0 0 ${d.w} ${d.h}`} className="block h-auto w-full" role="img" aria-label={`Carte vivante : Indice ${projete.indice.global} sur 100, ${compte("force")} points forts, ${compte("risque")} risques`}>
            <defs>
              <radialGradient id="cv-fond" cx="50%" cy="50%" r="65%">
                <stop offset="0" stopColor="#16296b" />
                <stop offset="1" stopColor="#0a1640" />
              </radialGradient>
              <filter id="cv-flou" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7" /></filter>
              <filter id="cv-lueur" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.2" /></filter>
              <pattern id="cv-poussiere" width="46" height="46" patternUnits="userSpaceOnUse">
                <circle cx="8" cy="12" r="0.9" fill="#c3d3ec" opacity="0.18" />
                <circle cx="31" cy="35" r="0.7" fill="#c3d3ec" opacity="0.12" />
              </pattern>
            </defs>
            <rect width={d.w} height={d.h} fill="url(#cv-fond)" />
            <rect width={d.w} height={d.h} fill="url(#cv-poussiere)" />

            {/* liens et signaux */}
            {liens.map((l) => (
              <g key={l.cle}>
                <path id={`cv-${l.cle}`} d={l.d} fill="none" stroke={l.couleur} strokeOpacity={l.fort ? 0.4 : 0.22} strokeWidth={l.fort ? 2.4 : 1.3} strokeDasharray={l.cle.startsWith("s-") ? "3 6" : undefined} />
                {!calme && (
                  <circle r={l.fort ? 3.6 : 2.6} fill={l.couleur} filter="url(#cv-lueur)">
                    <animateMotion dur={`${l.vitesse}s`} repeatCount="indefinite" begin={`${(l.cle.length % 7) * 0.37}s`}>
                      <mpath href={`#cv-${l.cle}`} />
                    </animateMotion>
                  </circle>
                )}
              </g>
            ))}

            {/* lobes */}
            {ORDRE_ILES.map((ile) => {
              const c = d.lobes[ile], s = projete.indice.iles[ile].score;
              return (
                <g key={ile}>
                  <circle cx={c.x} cy={c.y} r={haut ? 36 : 42} fill="#1c3480" stroke="#6baed5" strokeOpacity="0.6" strokeWidth="1.5" />
                  <text x={c.x} y={c.y + 2} textAnchor="middle" fontSize="22" fontWeight="800" fill="#f6f8fc">{s}</text>
                  <text x={c.x} y={c.y + 18} textAnchor="middle" fontSize="8.5" letterSpacing="0.5" fontWeight="600" fill="#c3d3ec">{ILES[ile].nom.toUpperCase()}</text>
                </g>
              );
            })}

            {/* noyau */}
            <g>
              <circle className="halo halo-coeur" cx={d.noyau.x} cy={d.noyau.y} r={72} fill="#5368b3" filter="url(#cv-flou)" />
              <circle cx={d.noyau.x} cy={d.noyau.y} r={56} fill="#112871" stroke="#f6f8fc" strokeOpacity="0.85" strokeWidth="2" />
              <text x={d.noyau.x} y={d.noyau.y + 10} textAnchor="middle" fontSize="38" fontWeight="800" fill="#f6f8fc">{projete.indice.global}</text>
              <text x={d.noyau.x} y={d.noyau.y + 30} textAnchor="middle" fontSize="8.5" letterSpacing="0.5" fontWeight="600" fill="#c3d3ec">INDICE ARCHIPEL</text>
              {delta > 0 && <text x={d.noyau.x} y={d.noyau.y - 30} textAnchor="middle" fontSize="15" fontWeight="800" fill="#3ddc97">+{delta}</text>}
            </g>

            {/* neurones */}
            {projete.neurones.map((n) => {
              const p = pos[n.id], actif = choix === n.id, simule = simulees.has(n.id);
              const opacite = visible(n) ? 1 : 0.18;
              const dessous = haut ? true : p.y >= (d.lobes[n.ile].y - 10);
              return (
                <g key={n.id} opacity={opacite} style={{ cursor: "pointer", transition: "opacity .3s" }} onClick={() => choisir(n.id)}
                  onMouseEnter={() => son.sphere(n.etat, true)}
                  role="button" tabIndex={0} aria-label={`${n.libelle} : ${LIBELLE_ETAT[n.etat]}${n.score !== null ? `, ${n.score} sur 100` : ""}${enCours.has(n.id) ? ", action en cours" : ""}`}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), choisir(n.id))}>
                  {(n.etat === "risque" || n.etat === "force") && (
                    <circle className={`halo ${n.etat === "risque" ? "halo-risque" : "halo-force"}`} cx={p.x} cy={p.y} r={n.etat === "risque" ? 22 : 18} fill={COULEUR[n.etat]} filter="url(#cv-flou)" />
                  )}
                  <circle cx={p.x} cy={p.y} r={actif ? 17 : 14} fill={COULEUR[n.etat]} stroke={actif ? "#f6f8fc" : "#0a1640"} strokeWidth={actif ? 3 : 2} style={{ transition: "fill .6s, r .2s" }} />
                  {n.etat === "force" && <path d={`M${p.x - 5.5} ${p.y} l3.8 3.8 l7 -7.4`} fill="none" stroke="#0a1640" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />}
                  {n.etat === "risque" && <text x={p.x} y={p.y + 5.5} textAnchor="middle" fontSize="16" fontWeight="800" fill="#0a1640">!</text>}
                  {n.etat === "vigilance" && <circle cx={p.x} cy={p.y} r={3.5} fill="#0a1640" />}
                  {simule && <circle cx={p.x} cy={p.y} r={22} fill="none" stroke="#3ddc97" strokeWidth="1.5" strokeDasharray="4 3" />}
                  {enCours.has(n.id) && !simule && <circle className="anneau" cx={p.x} cy={p.y} r={23} fill="none" stroke="#f6f8fc" strokeWidth="2" strokeDasharray="10 6" />}
                  <text x={p.x} y={dessous ? p.y + 36 : p.y - 26} textAnchor="middle" fontSize={haut ? 14 : 13} fontWeight={actif ? 700 : 500} fill={actif ? "#f6f8fc" : "#c3d3ec"}>{n.libelle}</text>
                </g>
              );
            })}
          </svg>

          {!diagnostique && (
            <div className="absolute inset-0 flex items-center justify-center bg-abysse/70 p-6 backdrop-blur-[2px]">
              <div className="max-w-sm rounded-2xl border border-white/15 bg-abysse/90 p-6 text-center">
                <p className="text-xs font-bold tracking-wide text-ciel uppercase">Carte éteinte</p>
                <p className="mt-2 text-lg font-bold">Le diagnostic va allumer votre carte.</p>
                <p className="mt-1 text-sm text-clair-doux">Douze questions, quelques minutes : chaque point de votre entreprise prendra sa couleur.</p>
                <a href="/diagnostic" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#3ddc97] px-5 text-sm font-bold text-abysse">Faire le diagnostic</a>
              </div>
            </div>
          )}

          {/* Pouls de l'entreprise */}
          {signal && (
            <div className="flex items-center gap-3 border-t border-white/10 px-5 py-3 text-sm sm:px-7" aria-live="polite">
              <span className="relative flex size-2.5 shrink-0">
                <span className="absolute inline-flex size-full animate-ping rounded-full opacity-70" style={{ background: COULEUR[signal.etat] }} />
                <span className="relative inline-flex size-2.5 rounded-full" style={{ background: COULEUR[signal.etat] }} />
              </span>
              <span className="shrink-0 text-xs font-bold tracking-wide whitespace-nowrap text-ciel uppercase">Pouls · {ILES[signal.ile].nom}</span>
              <span key={tic} className="truncate text-clair-doux">{signal.texte}</span>
            </div>
          )}
        </div>

        {/* Panneau de pilotage */}
        <aside id="cv-panneau" className="scroll-mt-4 flex flex-[1_1_300px] flex-col gap-4 border-t border-white/10 p-5 sm:p-7 lg:border-t-0 lg:border-l" aria-live="polite">
          <div className="rounded-2xl bg-white/5 p-4">
            <p className="text-xs font-bold tracking-wide text-ciel uppercase">Simulation</p>
            {simulees.size === 0 ? (
              <p className="mt-1 text-sm text-clair-doux">Choisissez un point de la carte, puis « Simuler l&apos;action » : vous voyez l&apos;effet sur l&apos;Indice avant de décider.</p>
            ) : (
              <>
                <p className="mt-1 text-2xl font-extrabold">
                  {reel.indice.global} → <span className="text-[#3ddc97]">{projete.indice.global}</span>
                  <span className="ml-2 text-base text-[#3ddc97]">+{delta} points</span>
                </p>
                <p className="text-sm text-clair-doux">{simulees.size} action{simulees.size > 1 ? "s" : ""} simulée{simulees.size > 1 ? "s" : ""}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={lancerSimulees} className="min-h-11 rounded-lg bg-[#3ddc97] px-4 text-sm font-bold text-abysse">
                    Lancer {simulees.size > 1 ? `ces ${simulees.size} actions` : "cette action"}
                  </button>
                  <button type="button" onClick={() => setSimulees(new Set())} className="min-h-11 rounded-lg px-3 text-sm font-semibold text-clair-doux underline">Réinitialiser</button>
                </div>
              </>
            )}
          </div>

          {sel && selReel ? (
            <div className="flex flex-col gap-3">
              <p className="text-xs font-bold tracking-wide text-ciel uppercase">{ILES[sel.ile].nom} · {ILES[sel.ile].domaine}</p>
              <h3 className="text-2xl font-extrabold">{sel.libelle}</h3>
              <p className="flex items-center gap-2 text-sm font-semibold">
                <span className="inline-block size-3 rounded-full" style={{ background: COULEUR[selReel.etat] }} />
                {LIBELLE_ETAT[selReel.etat]}{selReel.score !== null ? ` · ${selReel.score}/100` : ""}
                {simulees.has(sel.id) && <span className="text-[#3ddc97]">→ point fort (simulé)</span>}
              </p>
              <p className="text-sm text-clair-doux">{selReel.constat ?? (actionDe(sel.id)?.statut === "fait" ? "Consolidé grâce à l'action menée : Archipel le surveille pour qu'il le reste." : selReel.etat === "force" ? "Ce point est solide : Archipel le surveille pour qu'il le reste." : "Ce point mérite d'être consolidé.")}</p>
              {(selReel.action || actionDe(sel.id)) && (() => {
                const a = actionDe(sel.id);
                const titre = selReel.action?.titre ?? a!.tache.titre;
                const phase = selReel.action ? `Phare ${PHARES[selReel.action.phare]}` : a!.tache.phase;
                const st = a?.statut ?? "a_faire";
                const retard = a ? enRetard(a.tache, st, jour) : false;
                return (
                  <div className={`rounded-2xl border p-4 ${retard ? "border-[#ff7a59]" : st === "en_cours" ? "border-papier/60" : "border-white/15"}`}>
                    <p className="text-xs text-clair-doux">Action · {phase}</p>
                    <p className="font-semibold">{titre}</p>

                    {st === "fait" ? (
                      <p className="mt-2 text-sm font-semibold text-[#3ddc97]">Action réalisée{a?.responsable ? ` par ${a.responsable.nom}` : ""} : le point est passé au vert.</p>
                    ) : st === "en_cours" && a ? (
                      <>
                        <p className="mt-2 text-sm">
                          <span className="font-bold">{STATUTS.en_cours}</span> · {a.responsable?.nom ?? "responsable à nommer"}
                        </p>
                        <p className={`text-sm ${retard ? "font-bold text-[#ff9a80]" : "text-clair-doux"}`}>
                          {retard ? `En retard : échéance dépassée le ${dateCourte(a.tache.echeance)}` : `Échéance : ${dateCourte(a.tache.echeance, true)}`}
                        </p>
                        <button type="button" onClick={() => agir(sel.id, { statut: "fait" }, `« ${titre} » est faite : +${gainPotentiel(reponses, sel.id)} points d'Indice.`)}
                          className="mt-3 min-h-11 w-full rounded-lg bg-[#3ddc97] text-sm font-bold text-abysse">
                          Marquer comme faite · +{gainPotentiel(reponses, sel.id)} points
                        </button>
                        <button type="button" onClick={() => agir(sel.id, { statut: "a_faire" }, "Action remise à faire.")} className="mt-2 min-h-11 w-full rounded-lg text-sm font-semibold text-clair-doux underline">
                          Remettre à faire
                        </button>
                      </>
                    ) : a && etat ? (
                      <>
                        <p className="mt-1 text-sm text-[#3ddc97]">+{gainPotentiel(reponses, sel.id)} points d&apos;Indice si traité</p>
                        <div className="mt-3 grid gap-2 sm:grid-cols-2">
                          <label className="flex flex-col gap-1 text-xs text-clair-doux">
                            Responsable
                            <select value={etat.responsables[a.tache.id] ?? ""} onChange={(e) => agir(sel.id, { responsableId: e.target.value })}
                              className="min-h-11 rounded-lg border border-white/20 bg-abysse px-2 text-base text-papier sm:text-sm">
                              <option value="">À nommer</option>
                              {etat.equipe.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}
                            </select>
                          </label>
                          <div className="flex flex-col gap-1 text-xs text-clair-doux">
                            Échéance prévue
                            <span className="flex min-h-11 items-center text-sm font-semibold text-papier">{dateCourte(a.tache.echeance, true)}</span>
                          </div>
                        </div>
                        <button type="button" onClick={() => agir(sel.id, { statut: "en_cours" }, `Action lancée : ${a.responsable?.nom ?? "responsable à nommer"}, échéance le ${dateCourte(a.tache.echeance)}`)}
                          className="mt-3 min-h-11 w-full rounded-lg bg-papier text-sm font-bold text-marine">
                          Lancer l&apos;action maintenant
                        </button>
                        <button type="button" onClick={() => basculer(sel.id)} aria-pressed={simulees.has(sel.id)}
                          className="mt-2 min-h-11 w-full rounded-lg border border-white/25 text-sm font-semibold text-papier">
                          {simulees.has(sel.id) ? "Retirer de la simulation" : "Simuler d'abord"}
                        </button>
                      </>
                    ) : null}
                    <a href="/projet?modele=plan-consolidation" className="mt-3 inline-block text-sm font-semibold text-ciel underline">Voir dans le Gantt</a>
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="flex flex-col gap-2 text-sm text-clair-doux">
              <p className="text-base font-semibold text-papier">Touchez un point lumineux.</p>
              <p><span className="font-bold text-[#3ddc97]">Vert</span> : un point fort. <span className="font-bold text-[#ff7a59]">Lumière qui pulse</span> : un risque. <span className="font-bold text-ciel">Bleu</span> : à surveiller.</p>
              <p>Les signaux qui circulent montrent les liens entre vos activités : un risque se propage, une force soutient le reste.</p>
              <p>Depuis chaque point, lancez l&apos;action avec un responsable : elle part dans le plan et son anneau tourne tant qu&apos;elle est en cours.</p>
            </div>
          )}

          {message && (
            <p role="status" className="rounded-xl bg-[#3ddc97]/15 px-4 py-3 text-sm font-semibold text-[#9af0c8]">{message}</p>
          )}

          <ul className="mt-auto grid grid-cols-4 gap-2 text-center text-xs text-clair-doux">
            {(["force", "vigilance", "risque"] as const).map((e) => (
              <li key={e} className="rounded-xl bg-white/5 p-2">
                <span className="block text-xl font-extrabold" style={{ color: COULEUR[e] }}>{compte(e)}</span>
                {LIBELLE_ETAT[e]}
              </li>
            ))}
            <li className="rounded-xl bg-white/5 p-2">
              <span className="block text-xl font-extrabold text-papier">{enCours.size}</span>
              En cours
            </li>
          </ul>
        </aside>
      </div>
    </section>
  );
}
