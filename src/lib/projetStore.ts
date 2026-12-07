/**
 * Archipel — état partagé entre la carte vivante, le cockpit et le volet Projet.
 * © 2026 IDEAL Consulting.
 *
 * L'état vit dans le navigateur (localStorage) pour une interface instantanée, et il est
 * enregistré dans la base PostgreSQL du poste (API /api/espace) : il survit au navigateur.
 * Chaque écriture prévient les autres composants de la page (événement « archipel:maj »).
 * En mode démonstration (NEXT_PUBLIC_ARCHIPEL_DEMO=1), des données fictives remplissent les vides
 * et rien n'est envoyé au serveur.
 */
import { REPONSES_DEMO } from "@/data/demo";
import { simuler } from "./cerveau";
import { calculerIndice, type Reponses } from "./indice";
import { MODELES, idTacheAction, modeleDepuisDiagnostic, questionDeTache, type ModeleProjet } from "./modeles";
import { ErreurPlanification, planifier, versDate, versIso, type Statut, type TachePlanifiee } from "./planification";

export interface Membre { id: string; nom: string; role: string }

export interface EtatProjet {
  modeleId: string;
  nom: string;
  debut: string;
  fin: string;
  chefId: string;
  equipe: Membre[];
  statuts: Record<string, Statut>;
  responsables: Record<string, string>; // tâche → id du membre
  /** Diagnostic de départ du plan de consolidation : le plan ne change pas quand les actions avancent. */
  reponsesInitiales?: Reponses;
}

export const MODE_DEMO = process.env.NEXT_PUBLIC_ARCHIPEL_DEMO === "1";

export interface Entreprise { nom: string; secteur: string; dirigeant: string }

export const PLAN = "plan-consolidation";
const CLE = "archipel.projets.v1";
const CLE_DIAGNOSTIC = "archipel.diagnostic";
const CLE_ENTREPRISE = "archipel.entreprise.v1";
const CLE_EQUIPE = "archipel.equipe.v1";
const EVENEMENT = "archipel:maj";

export const EQUIPE_EXEMPLE: Membre[] = [
  { id: "m1", nom: "Clarisse Mba", role: "Chef de projet" },
  { id: "m2", nom: "Patrick Ndong", role: "Référent IT" },
  { id: "m3", nom: "Sandrine Obame", role: "Commercial" },
  { id: "m4", nom: "Hervé Mintsa", role: "Direction financière" },
  { id: "m5", nom: "Consultant IDEAL", role: "Consultant IDEAL" },
];

function lire<T>(cle: string): T | null {
  try { const v = localStorage.getItem(cle); return v ? (JSON.parse(v) as T) : null; } catch { return null; }
}
function ecrire(cle: string, v: unknown) {
  try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* stockage indisponible : l'état reste en mémoire */ }
  pousser();
}

// ——— Enregistrement dans la base du poste ———

let minuteur: ReturnType<typeof setTimeout> | null = null;
let hydratation: Promise<void> | null = null;

function cles(): Record<string, string> {
  const r: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k?.startsWith("archipel.")) r[k] = localStorage.getItem(k) ?? "";
  }
  return r;
}

/** Envoie l'espace au serveur, regroupé sur 600 ms ; en cas d'échec, le navigateur garde tout. */
function pousser() {
  if (MODE_DEMO || typeof window === "undefined") return;
  if (minuteur) clearTimeout(minuteur);
  minuteur = setTimeout(() => {
    void fetch("/api/espace", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cles()) })
      .catch(() => { /* hors ligne : nouvel essai à la prochaine écriture */ });
  }, 600);
}

/**
 * Charge l'espace enregistré sur le poste dans ce navigateur (une fois par page),
 * puis prévient les composants. Si la base est vide mais le navigateur a des données,
 * celles-ci sont envoyées : rien n'est perdu.
 */
export function hydrater(): Promise<void> {
  if (MODE_DEMO || typeof window === "undefined") return Promise.resolve();
  hydratation ??= fetch("/api/espace")
    .then((r) => (r.ok ? r.json() : null))
    .then((rep: { donnees: Record<string, string> | null } | null) => {
      if (rep?.donnees) {
        for (const [k, v] of Object.entries(rep.donnees)) if (k.startsWith("archipel.")) localStorage.setItem(k, v);
      } else if (rep && Object.keys(cles()).length) {
        pousser();
      }
    })
    .catch(() => { /* serveur injoignable : on travaille avec le navigateur */ })
    .finally(prevenir);
  return hydratation;
}

// ——— Entreprise et équipe ———

export const lireEntreprise = (): Entreprise | null =>
  lire<Entreprise>(CLE_ENTREPRISE) ?? (MODE_DEMO ? { nom: "Entreprise démo (fictive)", secteur: "Logistique", dirigeant: "Clarisse Mba" } : null);

export const lireEquipe = (): Membre[] => lire<Membre[]>(CLE_EQUIPE) ?? (MODE_DEMO ? EQUIPE_EXEMPLE : []);

export function enregistrerEntreprise(e: Entreprise, equipe: Membre[]) {
  ecrire(CLE_ENTREPRISE, e);
  ecrire(CLE_EQUIPE, equipe);
  // les projets déjà commencés reprennent la nouvelle équipe ; les autres seront recréés avec elle
  const tous = lire<Record<string, EtatProjet>>(CLE) ?? {};
  for (const id of Object.keys(tous)) {
    if (Object.keys(tous[id].statuts).length === 0) delete tous[id];
    else tous[id] = { ...tous[id], equipe };
  }
  ecrire(CLE, tous);
  prevenir();
}

export const aUnDiagnostic = () => MODE_DEMO || lire<Reponses>(CLE_DIAGNOSTIC) !== null;
export const lireDiagnostic = (): Reponses => lire<Reponses>(CLE_DIAGNOSTIC) ?? (MODE_DEMO ? REPONSES_DEMO : {});
export function enregistrerDiagnostic(r: Reponses) {
  ecrire(CLE_DIAGNOSTIC, r);
  // un nouveau diagnostic repart d'un plan neuf
  const tous = lire<Record<string, EtatProjet>>(CLE) ?? {};
  delete tous[PLAN];
  ecrire(CLE, tous);
  prevenir();
}

export function chargerModele(etat: Pick<EtatProjet, "modeleId" | "reponsesInitiales">): ModeleProjet {
  if (MODELES[etat.modeleId]) return MODELES[etat.modeleId];
  return modeleDepuisDiagnostic(calculerIndice(etat.reponsesInitiales ?? lireDiagnostic()));
}

/** Dates proposées : lundi prochain → vendredi de la dernière semaine conseillée. */
export function datesProposees(jour: string, semaines: number) {
  const d = versDate(jour);
  const decalage = (8 - d.getUTCDay()) % 7 || 7;
  const debut = new Date(d.getTime() + decalage * 86_400_000);
  const fin = new Date(debut.getTime() + ((semaines - 1) * 7 + 4) * 86_400_000);
  return { debut: versIso(debut), fin: versIso(fin) };
}

export function nouvelEtat(modeleId: string, jour: string): EtatProjet {
  const reponsesInitiales = modeleId === PLAN ? lireDiagnostic() : undefined;
  const m = chargerModele({ modeleId, reponsesInitiales });
  const { debut, fin } = datesProposees(jour, m.semainesConseillees);
  const equipe = lireEquipe();
  const responsables: Record<string, string> = {};
  for (const t of m.taches) {
    const membre = equipe.find((p) => p.role === t.role);
    if (membre) responsables[t.id] = membre.id;
  }
  const chef = equipe.find((p) => p.role === "Chef de projet") ?? equipe[0];
  return { modeleId, nom: m.nom, debut, fin, chefId: chef?.id ?? "", equipe, statuts: {}, responsables, reponsesInitiales };
}

export function lireProjet(modeleId: string, jour: string): EtatProjet {
  return lire<Record<string, EtatProjet>>(CLE)?.[modeleId] ?? nouvelEtat(modeleId, jour);
}

export function enregistrerProjet(etat: EtatProjet, notifier = true) {
  const tous = lire<Record<string, EtatProjet>>(CLE) ?? {};
  ecrire(CLE, { ...tous, [etat.modeleId]: etat });
  if (notifier) prevenir();
}

export function planDe(etat: EtatProjet): { taches: TachePlanifiee[]; erreur?: string } {
  try { return { taches: planifier(chargerModele(etat).taches, etat.debut, etat.fin) }; }
  catch (e) { return { taches: [], erreur: e instanceof ErreurPlanification ? e.message : "Planification impossible" }; }
}

// ——— Lien carte ↔ plan ———

/** Réponses « vivantes » : le diagnostic de départ, plus chaque action marquée faite. */
export function reponsesVivantes(etat: EtatProjet): Reponses {
  const faites = Object.entries(etat.statuts)
    .filter(([, s]) => s === "fait")
    .map(([id]) => questionDeTache(id))
    .filter((q): q is string => q !== null);
  return simuler(etat.reponsesInitiales ?? lireDiagnostic(), faites);
}

export interface ActionSurCarte {
  tache: TachePlanifiee;
  statut: Statut;
  responsable?: Membre;
}

/** Tâche du plan qui traite un point de la carte, avec son statut et son responsable. */
export function actionDuPoint(etat: EtatProjet, taches: TachePlanifiee[], questionId: string): ActionSurCarte | null {
  const tache = taches.find((t) => t.id === idTacheAction(questionId));
  if (!tache) return null;
  return {
    tache,
    statut: etat.statuts[tache.id] ?? "a_faire",
    responsable: etat.equipe.find((m) => m.id === etat.responsables[tache.id]),
  };
}

export function changerAction(etat: EtatProjet, questionId: string, p: { statut?: Statut; responsableId?: string }): EtatProjet {
  const id = idTacheAction(questionId);
  return {
    ...etat,
    statuts: p.statut ? { ...etat.statuts, [id]: p.statut } : etat.statuts,
    responsables: p.responsableId !== undefined ? { ...etat.responsables, [id]: p.responsableId } : etat.responsables,
  };
}

// ——— Synchronisation entre composants ———

export function prevenir() {
  try { window.dispatchEvent(new Event(EVENEMENT)); } catch { /* hors navigateur */ }
}
export function ecouter(f: () => void) {
  window.addEventListener(EVENEMENT, f);
  window.addEventListener("storage", f);
  return () => { window.removeEventListener(EVENEMENT, f); window.removeEventListener("storage", f); };
}
