/**
 * Archipel — contrôles de sécurité communs aux routes d'API.
 * © 2026 IDEAL Consulting.
 *
 * - Hôtes autorisés : par défaut le poste lui-même (localhost, 127.0.0.1, ::1).
 *   Cela bloque le « DNS rebinding » : un site malveillant ne peut pas viser l'API
 *   locale en se faisant passer pour un autre nom. Liste élargie par ARCHIPEL_HOTES.
 * - Écritures : l'origine du navigateur doit être celle d'Archipel (anti-CSRF),
 *   et le corps doit être déclaré en JSON.
 */

const HOTES_LOCAUX = ["localhost", "127.0.0.1", "[::1]", "::1"];

export function hotesAutorises(env: string | undefined = process.env.ARCHIPEL_HOTES): string[] {
  const extra = (env ?? "").split(",").map((h) => h.trim().toLowerCase()).filter(Boolean);
  return [...HOTES_LOCAUX, ...extra];
}

/** « localhost:3000 » → « localhost » ; « [::1]:3000 » → « [::1] ». */
export function nomHote(hote: string): string {
  const h = hote.trim().toLowerCase();
  if (h.startsWith("[")) return h.slice(0, h.indexOf("]") + 1);
  return h.split(":")[0];
}

export type Refus = { statut: number; message: string };

/** Renvoie un refus, ou null si la requête peut passer. */
export function controler(request: Request, ecriture: boolean, hotes = hotesAutorises()): Refus | null {
  const hote = request.headers.get("host");
  if (!hote || !hotes.includes(nomHote(hote))) return { statut: 403, message: "Hôte non autorisé" };
  if (!ecriture) return null;

  const origine = request.headers.get("origin");
  if (origine) {
    let o: URL;
    try { o = new URL(origine); } catch { return { statut: 403, message: "Origine invalide" }; }
    if (o.host.toLowerCase() !== hote.toLowerCase()) return { statut: 403, message: "Origine non autorisée" };
  } else if (request.headers.get("sec-fetch-site") === "cross-site") {
    return { statut: 403, message: "Requête inter-sites refusée" };
  }
  const type = request.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("application/json")) return { statut: 415, message: "Le corps doit être en JSON" };
  return null;
}

export const reponseRefus = (r: Refus) => Response.json({ erreur: r.message }, { status: r.statut });
