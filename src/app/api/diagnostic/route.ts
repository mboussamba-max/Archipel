/**
 * POST /api/diagnostic — calcule l'Indice Archipel à partir des réponses.
 * © 2026 IDEAL Consulting.
 */
import { z } from "zod";
import { calculerIndice } from "@/lib/indice";
import { QUESTIONS } from "@/lib/referentiel";
import { controler, reponseRefus } from "@/lib/securite";

const idsValides = new Set(QUESTIONS.map((q) => q.id));

const Corps = z.object({
  reponses: z
    .record(z.string().max(64), z.string().max(64))
    .refine((r) => Object.keys(r).every((k) => idsValides.has(k)), "Question inconnue"),
});

export async function POST(request: Request) {
  const refus = controler(request, true);
  if (refus) return reponseRefus(refus);
  const texte = await request.text();
  if (texte.length > 20_000) return Response.json({ erreur: "Corps trop volumineux" }, { status: 413 });
  let json: unknown;
  try {
    json = JSON.parse(texte);
  } catch {
    return Response.json({ erreur: "Corps JSON invalide" }, { status: 400 });
  }
  const parsed = Corps.safeParse(json);
  if (!parsed.success) {
    return Response.json({ erreur: "Réponses invalides", details: parsed.error.issues }, { status: 400 });
  }
  return Response.json(calculerIndice(parsed.data.reponses));
}
