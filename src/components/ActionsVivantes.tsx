"use client";

/**
 * Le fil des actions du cockpit : ce qui est en cours, ce qui est en retard,
 * ce qu'il faut lancer ensuite. Synchronisé avec la carte vivante et le Gantt.
 * © 2026 IDEAL Consulting.
 */
import { useEffect, useState } from "react";
import { STATUTS, aujourdhui, avancement, dateCourte, enRetard } from "@/lib/planification";
import { PLAN, aUnDiagnostic, ecouter, lireProjet, planDe, type EtatProjet } from "@/lib/projetStore";

export function ActionsVivantes() {
  const [etat, setEtat] = useState<EtatProjet | null>(null);
  const [jour, setJour] = useState("");

  useEffect(() => {
    const j = aujourdhui();
    setJour(j);
    setEtat(lireProjet(PLAN, j));
    return ecouter(() => setEtat(lireProjet(PLAN, j)));
  }, []);

  if (!etat) return <p className="text-sm text-encre-douce">Chargement des actions…</p>;
  if (!aUnDiagnostic()) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-xl bg-papier p-5">
        <p className="font-semibold">Aucun plan pour l&apos;instant.</p>
        <p className="text-sm text-encre-douce">Le diagnostic propose les actions ; vous les lancez ensuite depuis la carte vivante.</p>
        <a href="/diagnostic" className="rounded-lg bg-marque px-4 py-2.5 text-sm font-semibold text-papier">Faire le diagnostic</a>
      </div>
    );
  }

  const taches = planDe(etat).taches.filter((t) => !t.jalon);
  const statut = (id: string) => etat.statuts[id] ?? "a_faire";
  const nom = (id: string) => etat.equipe.find((m) => m.id === etat.responsables[id])?.nom ?? "Responsable à nommer";
  const enRetards = taches.filter((t) => enRetard(t, statut(t.id), jour));
  const enCours = taches.filter((t) => statut(t.id) === "en_cours");
  const aLancer = taches.filter((t) => statut(t.id) === "a_faire").sort((a, b) => a.debut.localeCompare(b.debut));
  const faites = taches.filter((t) => statut(t.id) === "fait").length;
  const suivi = Object.fromEntries(taches.map((t) => [t.id, { statut: statut(t.id) }]));
  const lignes = [...new Set([...enRetards, ...enCours, ...aLancer])].slice(0, 4);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl bg-papier p-3"><p className="text-2xl font-extrabold text-marine">{avancement(taches, suivi)} %</p><p className="text-xs text-encre-douce">du plan réalisé</p></div>
        <div className="rounded-xl bg-papier p-3"><p className="text-2xl font-extrabold text-marque">{enCours.length}</p><p className="text-xs text-encre-douce">en cours · {faites} faites</p></div>
        <div className={`rounded-xl p-3 ${enRetards.length ? "bg-[#fff1ec]" : "bg-papier"}`}><p className={`text-2xl font-extrabold ${enRetards.length ? "text-[#a3381c]" : "text-marine"}`}>{enRetards.length}</p><p className="text-xs text-encre-douce">en retard</p></div>
      </div>
      <ul className="flex flex-col gap-2">
        {lignes.map((t) => {
          const st = statut(t.id);
          const retard = enRetard(t, st, jour);
          return (
            <li key={t.id} className={`flex flex-wrap items-center justify-between gap-2 rounded-lg p-4 ${retard ? "border border-[#ff7a59] bg-[#fff8f5]" : "bg-papier"}`}>
              <span className="min-w-0">
                <b className="block">{t.titre}</b>
                <span className="text-sm text-encre-douce">{nom(t.id)} · échéance {dateCourte(t.echeance)}</span>
              </span>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${retard ? "bg-[#a3381c] text-papier" : st === "en_cours" ? "bg-marque text-papier" : "bg-brume text-marine"}`}>
                {retard ? "En retard" : st === "a_faire" ? "À lancer" : STATUTS[st]}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-encre-douce">Lancez et terminez les actions directement depuis la carte vivante.</p>
    </div>
  );
}
