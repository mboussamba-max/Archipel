import type { NextConfig } from "next";

// Archipel — © 2026 IDEAL Consulting.

const dev = process.env.NODE_ENV !== "production";

/**
 * Politique de sécurité du contenu : tout vient d'Archipel lui-même.
 * Aucun script, police, image ni appel réseau externe n'est autorisé.
 * Next.js insère des scripts en ligne, d'où « unsafe-inline » ; « unsafe-eval » seulement en développement.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${dev ? " ws: wss:" : ""}`,
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const entetesSecurite = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }, // ignoré en HTTP local
];

const nextConfig: NextConfig = {
  output: "standalone", // image Docker légère
  poweredByHeader: false, // ne pas annoncer la technologie du serveur
  cacheComponents: true,
  partialPrefetching: true,
  // PostgreSQL embarqué : chargé tel quel par Node, pas regroupé
  serverExternalPackages: ["@electric-sql/pglite"],
  async headers() {
    return [
      { source: "/:chemin*", headers: entetesSecurite },
      // l'espace de travail ne doit jamais être mis en cache
      { source: "/api/:chemin*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
