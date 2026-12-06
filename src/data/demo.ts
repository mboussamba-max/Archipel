/**
 * Données de démonstration — entièrement FICTIVES.
 * Aucune donnée client réelle ne doit être commitée dans ce dépôt.
 * © 2026 IDEAL Consulting.
 */
import type { Reponses } from "@/lib/indice";

export const ENTREPRISE_DEMO = "Entreprise démo (fictive)";

/** Réponses fictives au diagnostic, utilisées par le cockpit de démonstration. */
export const REPONSES_DEMO: Reponses = {
  "b-dependance-client": "gt30",
  "b-marges": "parfois",
  "b-fournisseur": "non",
  "b-processus": "partiel",
  "r-mfa": "certains",
  "r-departs": "parfois",
  "r-sauvegardes": "mensuel",
  "r-mots-de-passe": "oui",
  "c-inventaire": "oui",
  "c-licences": "sais-pas",
  "c-excel": "oui",
  "c-doublons": "oui",
};

export interface IleCarte {
  id: string;
  nom: string;
  instrument: string;
  score: number;
  x: number;
  y: number;
  constats: string[];
}

export const ILES_CARTE: IleCarte[] = [
  { id: "fin", nom: "Finance", instrument: "Boussole", score: 66, x: 22, y: 30, constats: ["Marges suivies sur Excel, sans historique partagé.", "Clôture mensuelle en 12 jours."] },
  { id: "com", nom: "Commercial", instrument: "Boussole", score: 61, x: 78, y: 28, constats: ["Un client pèse plus de 30 % du chiffre d'affaires.", "Aucun CRM : contacts dans les téléphones."] },
  { id: "si", nom: "Systèmes d'information", instrument: "Cartographe", score: 58, x: 50, y: 45, constats: ["Licences payées sans usage vérifié.", "Plusieurs outils font la même chose."] },
  { id: "rh", nom: "Ressources humaines", instrument: "Boussole", score: 63, x: 28, y: 72, constats: ["Paie préparée à partir d'un fichier manuel.", "Départs non reliés à la fermeture des comptes."] },
  { id: "secu", nom: "Sécurité", instrument: "Récif", score: 44, x: 72, y: 74, constats: ["Des comptes n'ont pas la double authentification.", "Des comptes d'anciens salariés restent actifs."] },
];

export interface Pont {
  de: string;
  vers: string;
  fragile: boolean;
  d: string;
}

export const PONTS: Pont[] = [
  { de: "fin", vers: "si", fragile: false, d: "M22 30 Q35 20 50 45" },
  { de: "si", vers: "com", fragile: false, d: "M50 45 Q65 25 78 28" },
  { de: "si", vers: "secu", fragile: true, d: "M50 45 Q60 65 72 74" },
  { de: "fin", vers: "rh", fragile: false, d: "M22 30 Q20 55 28 72" },
  { de: "rh", vers: "si", fragile: true, d: "M28 72 Q40 70 50 45" },
  { de: "com", vers: "secu", fragile: false, d: "M78 28 Q85 50 72 74" },
];

export const OPPORTUNITE_DEMO = {
  titre: "Vendre le suivi de livraison à vos clients",
  detecteeLe: "2 déc. 2026",
  resume:
    "Vos livreurs saisissent déjà chaque étape dans un fichier partagé. Ces données, reliées à un lien de suivi envoyé par WhatsApp, deviennent un service que vos clients professionnels peuvent payer, et un argument face à vos concurrents.",
  iles: ["Commercial", "SI"],
  revenu: "[__ FCFA] / an",
  investissement: "[__ FCFA]",
  delai: "6 semaines",
  criteres: ["Coût", "Délai", "Paiement Mobile Money", "Notification WhatsApp", "Réutilise vos données"],
  options: [
    { nom: "Logiciel de suivi international", valeurs: ["Élevé, en devises", "2 semaines", "Non", "Partiel", "Non, ressaisie"], augmentee: false },
    { nom: "Développement sur mesure", valeurs: ["Très élevé", "4 à 6 mois", "Oui", "Oui", "Oui"], augmentee: false },
    { nom: "Module de votre ERP", valeurs: ["Moyen", "2 mois", "Non", "Non", "Partiel"], augmentee: false },
    { nom: "Solution augmentée Archipel", valeurs: ["Faible", "6 semaines", "Oui", "Oui", "Oui, sans ressaisie"], augmentee: true },
  ],
  etapes: [
    { titre: "Brancher vos données", texte: "Le fichier des livreurs devient une source automatique." },
    { titre: "Tester avec 5 clients", texte: "Un pilote gratuit d'un mois pour mesurer l'intérêt." },
    { titre: "Facturer le service", texte: "Abonnement mensuel pour les clients professionnels." },
  ],
};
