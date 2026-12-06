import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/** Connexion PostgreSQL paresseuse : rien n'est ouvert tant qu'aucune requête n'est faite. */
export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL manquante (voir .env.example)");
  const client = postgres(url, { max: 10 });
  return drizzle(client, { schema });
}
