/**
 * Archipel — la carte vivante de l'entreprise.
 * © 2026 IDEAL Consulting.
 *
 * L'entreprise est représentée comme un réseau neuronal :
 *  - un noyau (l'Indice Archipel) ;
 *  - trois lobes (Boussole, Récif, Cartographe) ;
 *  - un neurone par point diagnostiqué, coloré selon son état :
 *    force (vert), vigilance (bleu) ou risque (lumineux, pulsant) ;
 *  - des synapses entre neurones liés (ex. départs des salariés ↔ processus documentés).
 *
 * La simulation applique des actions (meilleure réponse sur un point) et recalcule
 * l'Indice : le dirigeant voit l'effet de ses décisions avant de les lancer.
 */
import { calculerIndice, type Reponses, type ResultatIndice } from "./indice";
import { ILES, QUESTIONS, type Action, type Ile } from "./referentiel";

export type Etat = "force" | "vigilance" | "risque" | "inconnu";

export interface Neurone {
  id: string;
  ile: Ile;
  libelle: string;
  score: number | null;
  etat: Etat;
  constat?: string;
  action?: Action;
  /** Réponse qui ferait passer ce point au meilleur niveau. */
  meilleureOption: string;
}

export const LIBELLES_COURTS: Record<string, string> = {
  "b-dependance-client": "Dépendance client",
  "b-marges": "Suivi des marges",
  "b-fournisseur": "Fournisseurs",
  "b-processus": "Processus clés",
  "r-mfa": "Double authentification",
  "r-departs": "Départs et accès",
  "r-sauvegardes": "Sauvegardes",
  "r-mots-de-passe": "Mots de passe",
  "c-inventaire": "Inventaire logiciels",
  "c-licences": "Licences",
  "c-excel": "Fichiers critiques",
  "c-doublons": "Outils en doublon",
};

/** Synapses : liens de cause à effet entre deux points, au-delà de leur lobe. */
export const SYNAPSES: [string, string][] = [
  ["r-departs", "b-processus"],
  ["c-inventaire", "c-licences"],
  ["c-licences", "b-marges"],
  ["b-dependance-client", "b-marges"],
  ["r-mots-de-passe", "r-mfa"],
  ["c-excel", "b-processus"],
  ["r-sauvegardes", "c-excel"],
  ["c-doublons", "c-inventaire"],
];

export function etatDe(score: number | null): Etat {
  if (score === null) return "inconnu";
  if (score >= 70) return "force";
  if (score >= 50) return "vigilance";
  return "risque";
}

export const LIBELLE_ETAT: Record<Etat, string> = {
  force: "Point fort",
  vigilance: "À surveiller",
  risque: "Risque",
  inconnu: "Non évalué",
};

export interface Cerveau {
  indice: ResultatIndice;
  neurones: Neurone[];
}

export function construireCerveau(reponses: Reponses): Cerveau {
  const indice = calculerIndice(reponses);
  const neurones = QUESTIONS.map((q): Neurone => {
    const option = q.options.find((o) => o.id === reponses[q.id]);
    const meilleure = [...q.options].sort((a, b) => b.score - a.score)[0];
    const pire = [...q.options].sort((a, b) => a.score - b.score)[0];
    return {
      id: q.id,
      ile: q.ile,
      libelle: LIBELLES_COURTS[q.id] ?? q.texte,
      score: option ? option.score : null,
      etat: etatDe(option ? option.score : null),
      constat: option?.constat,
      // pour un point non évalué, on montre l'action associée à la réponse la plus faible
      action: option?.action ?? (option ? undefined : pire.action),
      meilleureOption: meilleure.id,
    };
  });
  return { indice, neurones };
}

/** Applique les actions choisies : chaque point visé passe à sa meilleure réponse. */
export function simuler(reponses: Reponses, actionsSur: Iterable<string>): Reponses {
  const resultat = { ...reponses };
  for (const id of actionsSur) {
    const q = QUESTIONS.find((x) => x.id === id);
    if (!q) continue;
    resultat[id] = [...q.options].sort((a, b) => b.score - a.score)[0].id;
  }
  return resultat;
}

/** Gain d'Indice global si l'on traite ce seul point. */
export function gainPotentiel(reponses: Reponses, id: string): number {
  return calculerIndice(simuler(reponses, [id])).global - calculerIndice(reponses).global;
}

/** Messages du « pouls » : les signaux les plus importants, risques d'abord. */
export function pouls(c: Cerveau): { ile: Ile; texte: string; etat: Etat }[] {
  const ordre: Etat[] = ["risque", "vigilance", "force"];
  return c.neurones
    .filter((n) => n.etat !== "inconnu")
    .sort((a, b) => ordre.indexOf(a.etat) - ordre.indexOf(b.etat) || (a.score ?? 0) - (b.score ?? 0))
    .map((n) => ({
      ile: n.ile,
      etat: n.etat,
      texte: n.etat === "force" ? `${n.libelle} : point fort, à préserver` : (n.constat ?? `${n.libelle} : à surveiller`),
    }));
}

export { ILES };
