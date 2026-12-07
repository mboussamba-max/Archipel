"use client";

import { useEffect, useState } from "react";
import { MODE_DEMO, ecouter, lireEntreprise } from "@/lib/projetStore";

/** Nom de l'entreprise dans l'en-tête, mis à jour en direct. */
export function NomEntreprise() {
  const [nom, setNom] = useState("");
  useEffect(() => {
    const lireNom = () => setNom(lireEntreprise()?.nom ?? "");
    lireNom();
    return ecouter(lireNom);
  }, []);
  if (!nom) return null;
  return (
    <a href="/bienvenue" className="text-sm text-clair-doux hover:text-papier" title="Modifier l'entreprise et l'équipe">
      {nom}{MODE_DEMO ? "" : " · modifier"}
    </a>
  );
}

/** Mention « données de démonstration » affichée seulement en mode démo. */
export function MentionDemo({ texte = "Données de démonstration" }: { texte?: string }) {
  return MODE_DEMO ? <p className="text-sm text-encre-douce">{texte}</p> : null;
}
