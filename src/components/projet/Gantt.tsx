"use client";

import { STATUTS, dateCourte, enRetard, versDate, type Statut, type TachePlanifiee } from "@/lib/planification";

const JOUR = 86_400_000;

interface Props {
  taches: TachePlanifiee[];
  statuts: Record<string, Statut>;
  responsables: Record<string, string>;
  debut: string;
  fin: string;
  jour: string;
}

/** Diagramme de Gantt : une ligne par tâche, regroupées par phase, sur l'échelle réelle des jours. */
export function Gantt({ taches, statuts, responsables, debut, fin, jour }: Props) {
  const t0 = versDate(debut).getTime();
  const total = (versDate(fin).getTime() - t0) / JOUR + 1;
  const pos = (iso: string) => ((versDate(iso).getTime() - t0) / JOUR / total) * 100;
  const largeur = (a: string, b: string) => ((versDate(b).getTime() - versDate(a).getTime()) / JOUR + 1) / total * 100;

  // graduations : chaque lundi de la fenêtre
  const lundis: string[] = [];
  for (let t = t0; t <= versDate(fin).getTime(); t += JOUR) {
    const d = new Date(t);
    if (d.getUTCDay() === 1) lundis.push(d.toISOString().slice(0, 10));
  }
  const pas = lundis.length > 10 ? 2 : 1;
  const phases = [...new Set(taches.map((t) => t.phase))];
  const aujourdhuiVisible = jour >= debut && jour <= fin;

  return (
    <div className="overflow-x-auto rounded-2xl border border-trait bg-white">
      <div className="min-w-[760px]">
        {/* en-tête des semaines */}
        <div className="grid grid-cols-[240px_1fr] border-b border-trait bg-papier text-xs text-encre-douce">
          <div className="px-4 py-3 font-semibold text-encre">Tâche · responsable</div>
          <div className="relative h-10">
            {lundis.filter((_, i) => i % pas === 0).map((l) => (
              <span key={l} className="absolute top-3 -translate-x-1/2 whitespace-nowrap" style={{ left: `${pos(l)}%` }}>
                {dateCourte(l)}
              </span>
            ))}
          </div>
        </div>

        {phases.map((phase) => (
          <div key={phase}>
            <div className="border-b border-trait bg-brume/60 px-4 py-2 text-xs font-bold tracking-wide text-marine uppercase">{phase}</div>
            {taches.filter((t) => t.phase === phase).map((t) => {
              const st = statuts[t.id] ?? "a_faire";
              const retard = enRetard(t, st, jour);
              const fond = st === "fait" ? "bg-marine text-papier" : st === "en_cours" ? "bg-marque text-papier" : "bg-ciel/25 text-marine";
              return (
                <div key={t.id} className="grid grid-cols-[240px_1fr] border-b border-trait last:border-b-0">
                  <div className="px-4 py-2.5">
                    <p className="text-sm leading-snug font-semibold">{t.titre}</p>
                    <p className="text-xs text-encre-douce">{responsables[t.id] || "Responsable à nommer"}</p>
                  </div>
                  <div className="relative">
                    {lundis.map((l) => (
                      <span key={l} className="absolute inset-y-0 w-px bg-trait" style={{ left: `${pos(l)}%` }} aria-hidden="true" />
                    ))}
                    {aujourdhuiVisible && (
                      <span className="absolute inset-y-0 w-0.5 bg-fragile" style={{ left: `${pos(jour)}%` }} aria-hidden="true" />
                    )}
                    {t.jalon ? (
                      <span
                        className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-marine"
                        style={{ left: `${pos(t.echeance) + largeur(t.echeance, t.echeance) / 2}%` }}
                        title={`Jalon · ${dateCourte(t.echeance, true)}`}
                      />
                    ) : (
                      <span
                        className={`absolute top-1/2 flex h-7 -translate-y-1/2 items-center overflow-hidden rounded-md px-2 text-[11px] font-semibold whitespace-nowrap ${fond} ${retard ? "ring-2 ring-fragile" : ""}`}
                        style={{ left: `${pos(t.debut)}%`, width: `max(${largeur(t.debut, t.echeance)}%, 8px)` }}
                        title={`${t.titre} · ${dateCourte(t.debut)} → ${dateCourte(t.echeance)} · ${STATUTS[st]}${retard ? " · en retard" : ""}`}
                      >
                        {largeur(t.debut, t.echeance) >= 7 ? (retard ? "En retard" : STATUTS[st]) : ""}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}

        <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-trait bg-papier px-4 py-3 text-xs text-encre-douce">
          <span><i className="mr-1.5 inline-block size-3 rounded-sm bg-ciel/25 align-middle ring-1 ring-ciel" />À faire</span>
          <span><i className="mr-1.5 inline-block size-3 rounded-sm bg-marque align-middle" />En cours</span>
          <span><i className="mr-1.5 inline-block size-3 rounded-sm bg-marine align-middle" />Fait</span>
          <span><i className="mr-1.5 inline-block size-3 rounded-sm align-middle ring-2 ring-fragile" />En retard</span>
          <span><i className="mr-1.5 inline-block size-3 rotate-45 bg-marine align-middle" />Jalon</span>
          {aujourdhuiVisible && <span><i className="mr-1.5 inline-block h-3 w-0.5 bg-fragile align-middle" />Aujourd&apos;hui</span>}
        </div>
      </div>
    </div>
  );
}
