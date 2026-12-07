"use client";

import { useEffect } from "react";
import { hydrater } from "@/lib/projetStore";

/** Charge l'espace enregistré sur ce poste dès l'ouverture d'une page. */
export function Synchro() {
  useEffect(() => { void hydrater(); }, []);
  return null;
}
