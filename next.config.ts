import type { NextConfig } from "next";

// Archipel — © 2026 IDEAL Consulting.
const nextConfig: NextConfig = {
  output: "standalone", // image Docker légère
  cacheComponents: true,
  partialPrefetching: true,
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
