/**
 * Archipel — référentiel du diagnostic express.
 * © 2026 IDEAL Consulting. Tous droits réservés.
 *
 * Chaque question appartient à une île du diagnostic triple :
 *  - boussole    : business (valeur, dépendances, processus)
 *  - recif       : sécurité (accès, sauvegardes, exposition)
 *  - cartographe : systèmes d'information (outils, licences, données)
 *
 * Chaque option donne un score de 0 à 100. Une option faible peut déclencher
 * un constat et une action rattachée à un Phare.
 */

export type Ile = "boussole" | "recif" | "cartographe";
export type Phare = "cartographie" | "securise" | "optimise" | "pilote";

export interface Action {
  titre: string;
  phare: Phare;
  /** Points d'Indice que l'action peut faire gagner sur son île. */
  gain: number;
}

export interface Option {
  id: string;
  libelle: string;
  score: number;
  constat?: string;
  action?: Action;
}

export interface Question {
  id: string;
  ile: Ile;
  texte: string;
  /** Poids relatif de la question dans son île (1 = normal). */
  poids: number;
  options: Option[];
}

export const ILES: Record<Ile, { nom: string; instrument: string; domaine: string }> = {
  boussole: { nom: "Boussole", instrument: "Boussole", domaine: "Business" },
  recif: { nom: "Récif", instrument: "Récif", domaine: "Sécurité" },
  cartographe: { nom: "Cartographe", instrument: "Cartographe", domaine: "Systèmes d'information" },
};

export const PHARES: Record<Phare, string> = {
  cartographie: "Cartographié",
  securise: "Sécurisé",
  optimise: "Optimisé",
  pilote: "Piloté",
};

export const QUESTIONS: Question[] = [
  // ——— Boussole · Business ———
  {
    id: "b-dependance-client",
    ile: "boussole",
    texte: "Quelle part de votre chiffre d'affaires vient de votre plus gros client ?",
    poids: 2,
    options: [
      { id: "lt15", libelle: "Moins de 15 %", score: 100 },
      { id: "15-30", libelle: "Entre 15 et 30 %", score: 70 },
      {
        id: "gt30",
        libelle: "Plus de 30 %",
        score: 30,
        constat: "Un client pèse plus de 30 % du chiffre d'affaires.",
        action: { titre: "Lancer un plan de diversification commerciale", phare: "pilote", gain: 6 },
      },
    ],
  },
  {
    id: "b-marges",
    ile: "boussole",
    texte: "Connaissez-vous votre marge par activité ou par produit ?",
    poids: 2,
    options: [
      { id: "oui", libelle: "Oui, chaque mois", score: 100 },
      { id: "parfois", libelle: "Une fois par an", score: 55 },
      {
        id: "non",
        libelle: "Non",
        score: 15,
        constat: "Les marges par activité ne sont pas suivies.",
        action: { titre: "Mettre en place un suivi mensuel des marges", phare: "pilote", gain: 8 },
      },
    ],
  },
  {
    id: "b-fournisseur",
    ile: "boussole",
    texte: "Un fournisseur unique pourrait-il bloquer votre activité ?",
    poids: 1,
    options: [
      { id: "non", libelle: "Non, nous avons des alternatives", score: 100 },
      {
        id: "oui",
        libelle: "Oui",
        score: 30,
        constat: "Dépendance critique à un fournisseur unique.",
        action: { titre: "Qualifier un fournisseur de secours", phare: "pilote", gain: 4 },
      },
    ],
  },
  {
    id: "b-processus",
    ile: "boussole",
    texte: "Vos processus clés (vente, facturation, paie) sont-ils documentés ?",
    poids: 1,
    options: [
      { id: "oui", libelle: "Oui, à jour", score: 100 },
      { id: "partiel", libelle: "En partie", score: 55 },
      {
        id: "non",
        libelle: "Non, tout est dans les têtes",
        score: 20,
        constat: "Les processus clés ne sont pas documentés.",
        action: { titre: "Cartographier les 3 processus clés", phare: "cartographie", gain: 5 },
      },
    ],
  },

  // ——— Récif · Sécurité ———
  {
    id: "r-mfa",
    ile: "recif",
    texte: "La double authentification est-elle activée sur les messageries ?",
    poids: 3,
    options: [
      { id: "tous", libelle: "Pour tous", score: 100 },
      {
        id: "certains",
        libelle: "Pour certains",
        score: 45,
        constat: "Des comptes n'ont pas la double authentification.",
        action: { titre: "Activer la double authentification sur tous les comptes", phare: "securise", gain: 9 },
      },
      {
        id: "aucun",
        libelle: "Pour personne",
        score: 5,
        constat: "Aucun compte n'a la double authentification.",
        action: { titre: "Activer la double authentification sur tous les comptes", phare: "securise", gain: 12 },
      },
    ],
  },
  {
    id: "r-departs",
    ile: "recif",
    texte: "Quand un salarié part, ses accès sont-ils fermés le jour même ?",
    poids: 2,
    options: [
      { id: "toujours", libelle: "Toujours", score: 100 },
      {
        id: "parfois",
        libelle: "Quand on y pense",
        score: 30,
        constat: "Des comptes d'anciens salariés peuvent rester actifs.",
        action: { titre: "Fermer les comptes des anciens salariés et créer une procédure de départ", phare: "securise", gain: 7 },
      },
    ],
  },
  {
    id: "r-sauvegardes",
    ile: "recif",
    texte: "Vos sauvegardes sont-elles testées ?",
    poids: 3,
    options: [
      { id: "mensuel", libelle: "Oui, chaque mois", score: 100 },
      {
        id: "jamais",
        libelle: "Jamais testées",
        score: 25,
        constat: "Les sauvegardes n'ont jamais été restaurées.",
        action: { titre: "Tester la restauration d'une sauvegarde", phare: "securise", gain: 8 },
      },
      {
        id: "aucune",
        libelle: "Pas de sauvegarde",
        score: 0,
        constat: "Aucune sauvegarde des données de l'entreprise.",
        action: { titre: "Mettre en place une sauvegarde 3-2-1", phare: "securise", gain: 14 },
      },
    ],
  },
  {
    id: "r-mots-de-passe",
    ile: "recif",
    texte: "Des mots de passe sont-ils partagés entre plusieurs personnes ?",
    poids: 1,
    options: [
      { id: "non", libelle: "Non, chacun a les siens", score: 100 },
      {
        id: "oui",
        libelle: "Oui",
        score: 25,
        constat: "Des mots de passe sont partagés.",
        action: { titre: "Déployer un gestionnaire de mots de passe d'équipe", phare: "securise", gain: 5 },
      },
    ],
  },

  // ——— Cartographe · Systèmes d'information ———
  {
    id: "c-inventaire",
    ile: "cartographe",
    texte: "Avez-vous la liste de tous les logiciels payés par l'entreprise ?",
    poids: 2,
    options: [
      { id: "oui", libelle: "Oui, à jour", score: 100 },
      {
        id: "non",
        libelle: "Non",
        score: 25,
        constat: "Aucun inventaire des logiciels et abonnements.",
        action: { titre: "Établir l'inventaire des logiciels et licences", phare: "cartographie", gain: 7 },
      },
    ],
  },
  {
    id: "c-licences",
    ile: "cartographe",
    texte: "Certaines licences sont-elles payées sans être utilisées ?",
    poids: 2,
    options: [
      { id: "non", libelle: "Non, nous vérifions", score: 100 },
      {
        id: "sais-pas",
        libelle: "Je ne sais pas",
        score: 40,
        constat: "Licences potentiellement payées sans usage.",
        action: { titre: "Résilier les licences inutilisées", phare: "optimise", gain: 6 },
      },
    ],
  },
  {
    id: "c-excel",
    ile: "cartographe",
    texte: "Des fichiers Excel sont-ils critiques pour faire tourner l'entreprise ?",
    poids: 1,
    options: [
      { id: "non", libelle: "Non", score: 100 },
      {
        id: "oui",
        libelle: "Oui, plusieurs",
        score: 35,
        constat: "Des fichiers manuels portent des processus critiques.",
        action: { titre: "Automatiser le fichier critique le plus utilisé", phare: "optimise", gain: 5 },
      },
    ],
  },
  {
    id: "c-doublons",
    ile: "cartographe",
    texte: "Plusieurs outils font-ils la même chose (messagerie, stockage, CRM) ?",
    poids: 1,
    options: [
      { id: "non", libelle: "Non", score: 100 },
      {
        id: "oui",
        libelle: "Oui",
        score: 40,
        constat: "Des outils font doublon.",
        action: { titre: "Rationaliser les outils en doublon", phare: "optimise", gain: 4 },
      },
    ],
  },
];
