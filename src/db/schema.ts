/**
 * Archipel — modèle de données (PostgreSQL, Drizzle ORM).
 * © 2026 IDEAL Consulting.
 *
 * La carte en graphe (personnes, outils, données, processus) vit dans Neo4j ;
 * PostgreSQL garde les données métier, les diagnostics et l'historique de l'Indice.
 */
import { date, integer, jsonb, pgEnum, pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

export const ileEnum = pgEnum("ile", ["boussole", "recif", "cartographe"]);
export const phareEnum = pgEnum("phare", ["cartographie", "securise", "optimise", "pilote"]);
export const statutActionEnum = pgEnum("statut_action", ["a_faire", "en_cours", "fait"]);
export const roleEnum = pgEnum("role", ["dirigeant", "referent", "consultant"]);

export const entreprises = pgTable("entreprises", {
  id: uuid("id").primaryKey().defaultRandom(),
  nom: varchar("nom", { length: 200 }).notNull(),
  secteur: varchar("secteur", { length: 100 }),
  creeLe: timestamp("cree_le", { withTimezone: true }).defaultNow().notNull(),
});

export const utilisateurs = pgTable("utilisateurs", {
  id: uuid("id").primaryKey().defaultRandom(),
  entrepriseId: uuid("entreprise_id").references(() => entreprises.id, { onDelete: "cascade" }),
  email: varchar("email", { length: 254 }).notNull().unique(),
  nom: varchar("nom", { length: 200 }),
  role: roleEnum("role").notNull().default("dirigeant"),
});

export const diagnostics = pgTable("diagnostics", {
  id: uuid("id").primaryKey().defaultRandom(),
  entrepriseId: uuid("entreprise_id").notNull().references(() => entreprises.id, { onDelete: "cascade" }),
  versionGrille: varchar("version_grille", { length: 10 }).notNull(),
  /** Réponses brutes : questionId → optionId. */
  reponses: jsonb("reponses").$type<Record<string, string>>().notNull(),
  indiceGlobal: integer("indice_global").notNull(),
  scoreBoussole: integer("score_boussole").notNull(),
  scoreRecif: integer("score_recif").notNull(),
  scoreCartographe: integer("score_cartographe").notNull(),
  realiseLe: timestamp("realise_le", { withTimezone: true }).defaultNow().notNull(),
});

export const actions = pgTable("actions", {
  id: uuid("id").primaryKey().defaultRandom(),
  diagnosticId: uuid("diagnostic_id").notNull().references(() => diagnostics.id, { onDelete: "cascade" }),
  titre: text("titre").notNull(),
  ile: ileEnum("ile").notNull(),
  phare: phareEnum("phare").notNull(),
  gain: integer("gain").notNull(),
  statut: statutActionEnum("statut").notNull().default("a_faire"),
  responsableId: uuid("responsable_id").references(() => utilisateurs.id),
  echeance: timestamp("echeance", { withTimezone: true }),
});

export const opportunites = pgTable("opportunites", {
  id: uuid("id").primaryKey().defaultRandom(),
  entrepriseId: uuid("entreprise_id").notNull().references(() => entreprises.id, { onDelete: "cascade" }),
  titre: text("titre").notNull(),
  resume: text("resume").notNull(),
  /** Comparaison aux solutions existantes et solution augmentée. */
  comparaison: jsonb("comparaison").notNull(),
  statut: varchar("statut", { length: 30 }).notNull().default("proposee"),
  detecteeLe: timestamp("detectee_le", { withTimezone: true }).defaultNow().notNull(),
});

/** Journal d'audit : chaque accès et chaque appel IA est tracé. */
export const journalAudit = pgTable("journal_audit", {
  id: uuid("id").primaryKey().defaultRandom(),
  entrepriseId: uuid("entreprise_id").references(() => entreprises.id),
  acteur: varchar("acteur", { length: 254 }).notNull(),
  evenement: varchar("evenement", { length: 100 }).notNull(),
  details: jsonb("details"),
  horodatage: timestamp("horodatage", { withTimezone: true }).defaultNow().notNull(),
});

// ——— Gestion de projet : du plan à l'action ———

export const statutTacheEnum = pgEnum("statut_tache", ["a_faire", "en_cours", "fait"]);

export const projets = pgTable("projets", {
  id: uuid("id").primaryKey().defaultRandom(),
  entrepriseId: uuid("entreprise_id").notNull().references(() => entreprises.id, { onDelete: "cascade" }),
  /** Modèle d'origine : plan de consolidation (diagnostic) ou opportunité Horizon. */
  modele: varchar("modele", { length: 60 }).notNull(),
  opportuniteId: uuid("opportunite_id").references(() => opportunites.id),
  nom: varchar("nom", { length: 200 }).notNull(),
  chefDeProjetId: uuid("chef_de_projet_id").references(() => membresProjet.id),
  debut: date("debut").notNull(),
  fin: date("fin").notNull(),
  creeLe: timestamp("cree_le", { withTimezone: true }).defaultNow().notNull(),
});

/** Membres de l'équipe projet : pas forcément des utilisateurs d'Archipel. */
export const membresProjet = pgTable("membres_projet", {
  id: uuid("id").primaryKey().defaultRandom(),
  entrepriseId: uuid("entreprise_id").notNull().references(() => entreprises.id, { onDelete: "cascade" }),
  nom: varchar("nom", { length: 200 }).notNull(),
  role: varchar("role", { length: 60 }).notNull(),
  utilisateurId: uuid("utilisateur_id").references(() => utilisateurs.id),
});

export const tachesProjet = pgTable("taches_projet", {
  id: uuid("id").primaryKey().defaultRandom(),
  projetId: uuid("projet_id").notNull().references(() => projets.id, { onDelete: "cascade" }),
  cle: varchar("cle", { length: 40 }).notNull(),
  titre: text("titre").notNull(),
  phase: varchar("phase", { length: 60 }).notNull(),
  poids: integer("poids").notNull(),
  /** Clés des tâches prérequises. */
  apres: jsonb("apres").$type<string[]>().notNull().default([]),
  debut: date("debut").notNull(),
  echeance: date("echeance").notNull(),
  responsableId: uuid("responsable_id").references(() => membresProjet.id),
  statut: statutTacheEnum("statut").notNull().default("a_faire"),
});

// ——— Espace de travail (mode poste unique) ———

/**
 * Document de l'espace de travail : entreprise, équipe, diagnostic, projets.
 * Sur un poste unique, un seul espace (id « local ») ; en multi-utilisateur,
 * il sera éclaté dans les tables ci-dessus.
 */
export const espaces = pgTable("espaces", {
  id: varchar("id", { length: 60 }).primaryKey(),
  donnees: jsonb("donnees").$type<Record<string, unknown>>().notNull(),
  majLe: timestamp("maj_le", { withTimezone: true }).defaultNow().notNull(),
});
