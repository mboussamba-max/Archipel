"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { hydrater, lireEntreprise } from "@/lib/projetStore";

/** Sans entreprise enregistrée, on commence par l'accueil. */
export function GardeAccueil() {
  const router = useRouter();
  useEffect(() => {
    void hydrater().then(() => { if (!lireEntreprise()) router.replace("/bienvenue"); });
  }, [router]);
  return null;
}
