/**
 * GET /api/espace — l'espace de travail enregistré sur ce poste.
 * PUT /api/espace — enregistre l'espace (entreprise, équipe, diagnostic, projets).
 * © 2026 IDEAL Consulting.
 */
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { espaces } from "@/db/schema";
import { controler, reponseRefus } from "@/lib/securite";

const ID = "local";
const TAILLE_MAX = 2_000_000; // 2 Mo : largement assez pour un espace

/** Seules les clés « archipel.* » sont acceptées, chacune en texte JSON. */
const Espace = z.record(z.string().regex(/^archipel\.[a-z0-9.]+$/).max(60), z.string().max(TAILLE_MAX));

export async function GET(request: Request) {
  const refus = controler(request, false);
  if (refus) return reponseRefus(refus);
  try {
    const db = await getDb();
    const [ligne] = await db.select().from(espaces).where(eq(espaces.id, ID));
    return Response.json({ donnees: ligne?.donnees ?? null, majLe: ligne?.majLe ?? null });
  } catch (e) {
    console.error("[archipel] lecture de l'espace impossible", e);
    return Response.json({ erreur: "Base de données indisponible" }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  const refus = controler(request, true);
  if (refus) return reponseRefus(refus);
  const texte = await request.text();
  if (texte.length > TAILLE_MAX) return Response.json({ erreur: "Espace trop volumineux" }, { status: 413 });
  let json: unknown;
  try { json = JSON.parse(texte); } catch { return Response.json({ erreur: "JSON invalide" }, { status: 400 }); }
  const parsed = Espace.safeParse(json);
  if (!parsed.success) return Response.json({ erreur: "Espace invalide", details: parsed.error.issues }, { status: 400 });
  try {
    const db = await getDb();
    const maintenant = new Date();
    await db
      .insert(espaces)
      .values({ id: ID, donnees: parsed.data, majLe: maintenant })
      .onConflictDoUpdate({ target: espaces.id, set: { donnees: parsed.data, majLe: maintenant } });
    return Response.json({ ok: true, majLe: maintenant });
  } catch (e) {
    console.error("[archipel] écriture de l'espace impossible", e);
    return Response.json({ erreur: "Base de données indisponible" }, { status: 503 });
  }
}
