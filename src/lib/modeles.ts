/**
 * Archipel — modèles de projets : du diagnostic au plan d'action.
 * © 2026 IDEAL Consulting.
 *
 * Un modèle décrit les tâches, leurs poids relatifs et leurs dépendances.
 * Les dates réelles ne sont calculées qu'une fois les dates de début et de fin
 * fixées par le chef de projet (voir planification.ts).
 */
import type { ResultatIndice } from "./indice";
import type { TacheModele } from "./planification";
import { PHARES, type Phare } from "./referentiel";

export interface ModeleProjet {
  id: string;
  nom: string;
  origine: string;
  /** Durée conseillée, en semaines. */
  semainesConseillees: number;
  taches: TacheModele[];
}

export const ROLES = ["Chef de projet", "Référent IT", "Commercial", "Direction financière", "Consultant IDEAL"] as const;

const HORIZON_LIVRAISON: ModeleProjet = {
  id: "horizon-suivi-livraison",
  nom: "Vendre le suivi de livraison à vos clients",
  origine: "Opportunité Horizon",
  semainesConseillees: 6,
  taches: [
    { id: "h1", titre: "Valider le périmètre et les indicateurs de succès", phase: "Cadrage", poids: 2, role: "Chef de projet" },
    { id: "h2", titre: "Recenser les données saisies par les livreurs", phase: "Cadrage", poids: 2, role: "Référent IT" },
    { id: "h3", titre: "Brancher le fichier des livreurs comme source automatique", phase: "Réalisation", poids: 4, apres: ["h1", "h2"], role: "Référent IT" },
    { id: "h4", titre: "Créer le lien de suivi envoyé par WhatsApp", phase: "Réalisation", poids: 4, apres: ["h3"], role: "Consultant IDEAL" },
    { id: "h5", titre: "Intégrer le paiement Mobile Money", phase: "Réalisation", poids: 3, apres: ["h3"], role: "Direction financière" },
    { id: "h6", titre: "Recruter 5 clients pilotes", phase: "Pilote", poids: 2, apres: ["h1"], role: "Commercial" },
    { id: "h7", titre: "Pilote d'un mois avec les 5 clients", phase: "Pilote", poids: 5, apres: ["h4", "h5", "h6"], role: "Commercial" },
    { id: "h8", titre: "Mesurer l'intérêt et ajuster l'offre", phase: "Pilote", poids: 2, apres: ["h7"], role: "Chef de projet" },
    { id: "h9", titre: "Fixer le prix de l'abonnement", phase: "Lancement", poids: 1, apres: ["h8"], role: "Direction financière" },
    { id: "h10", titre: "Lancement commercial", phase: "Lancement", poids: 0, apres: ["h9"], role: "Chef de projet" },
  ],
};

const PHASE_PHARE: Record<Phare, string> = {
  securise: "Phare Sécurisé",
  optimise: "Phare Optimisé",
  cartographie: "Phare Cartographié",
  pilote: "Phare Piloté",
};
const ROLE_PHARE: Record<Phare, string> = {
  securise: "Référent IT",
  optimise: "Direction financière",
  cartographie: "Consultant IDEAL",
  pilote: "Chef de projet",
};

/**
 * Transforme les actions issues du diagnostic en plan de consolidation :
 * les actions d'un même Phare s'enchaînent (gain le plus élevé d'abord),
 * les Phares avancent en parallèle, et une revue de l'Indice clôt le plan.
 */
/** Identifiant de la tâche qui traite un point du diagnostic. */
export const idTacheAction = (questionId: string) => `a-${questionId}`;
export const questionDeTache = (tacheId: string) => (tacheId.startsWith("a-") ? tacheId.slice(2) : null);

export function modeleDepuisDiagnostic(r: ResultatIndice): ModeleProjet {
  const taches: TacheModele[] = [
    { id: "p0", titre: "Lancer le plan et nommer les responsables", phase: "Lancement", poids: 1, role: "Chef de projet" },
  ];
  const dernieres: string[] = [];
  const phares = [...new Set(r.actions.map((a) => a.phare))];
  for (const phare of phares) {
    let precedente = "p0";
    r.actions
      .filter((a) => a.phare === phare)
      .forEach((a) => {
        // l'identifiant relie la tâche au point de la carte qu'elle traite
        const id = idTacheAction(a.questionId);
        taches.push({ id, titre: a.titre, phase: PHASE_PHARE[phare], poids: Math.max(1, Math.round(a.gain / 3)), apres: [precedente], role: ROLE_PHARE[phare] });
        precedente = id;
      });
    dernieres.push(precedente);
  }
  taches.push({ id: "revue", titre: "Revue de l'Indice Archipel", phase: "Clôture", poids: 0, apres: dernieres.length ? dernieres : ["p0"], role: "Consultant IDEAL" });

  return {
    id: "plan-consolidation",
    nom: "Plan de consolidation des 4 Phares",
    origine: `Diagnostic · ${r.actions.length} actions · ${phares.map((p) => PHARES[p]).join(", ")}`,
    semainesConseillees: 6,
    taches,
  };
}

export const MODELES: Record<string, ModeleProjet> = {
  [HORIZON_LIVRAISON.id]: HORIZON_LIVRAISON,
};
