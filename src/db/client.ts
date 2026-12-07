/**
 * Accès à la base de données Archipel.
 * © 2026 IDEAL Consulting.
 *
 * - DATABASE_URL définie (Docker, serveur) : PostgreSQL classique.
 * - Sinon (poste unique) : PostgreSQL embarqué (PGlite), sans installation,
 *   dans le dossier donnees-clients/ — exclu de Git, jamais poussé sur GitHub.
 * Les migrations du dossier drizzle/ sont appliquées au premier accès.
 */
import path from "node:path";
import * as schema from "./schema";

export const DOSSIER_DONNEES = path.join(process.cwd(), "donnees-clients", "archipel-db");

type Db = Awaited<ReturnType<typeof ouvrir>>;
let promesse: Promise<Db> | null = null;

async function ouvrir() {
  const migrations = { migrationsFolder: path.join(process.cwd(), "drizzle") };
  if (process.env.DATABASE_URL) {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    const db = drizzle(postgres(process.env.DATABASE_URL, { max: 10 }), { schema });
    await migrate(db, migrations);
    return db;
  }
  const { mkdirSync } = await import("node:fs");
  mkdirSync(DOSSIER_DONNEES, { recursive: true, mode: 0o700 }); // dossier lisible par le seul utilisateur du poste
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const db = drizzle(new PGlite(DOSSIER_DONNEES), { schema });
  await migrate(db, migrations);
  return db;
}

/** Connexion unique, ouverte et migrée au premier appel. */
export function getDb() {
  promesse ??= ouvrir().catch((e) => { promesse = null; throw e; });
  return promesse;
}
