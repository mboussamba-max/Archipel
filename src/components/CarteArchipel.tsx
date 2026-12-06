"use client";

import { useState } from "react";
import type { IleCarte, Pont } from "@/data/demo";
import { niveau } from "@/lib/indice";
import { Barre } from "./Entete";

export function CarteArchipel({ iles, ponts }: { iles: IleCarte[]; ponts: Pont[] }) {
  const pire = iles.reduce((m, i) => (i.score < m.score ? i : m), iles[0]);
  const [choix, setChoix] = useState(pire.id);
  const sel = iles.find((i) => i.id === choix) ?? pire;

  return (
    <div className="flex flex-wrap gap-4">
      <div className="relative h-[560px] min-w-0 flex-[999_1_560px] overflow-hidden rounded-2xl bg-abysse">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
          {ponts.map((p) => (
            <path
              key={`${p.de}-${p.vers}`}
              d={p.d}
              fill="none"
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
              stroke={p.fragile ? "var(--color-fragile)" : "var(--color-ciel)"}
              strokeDasharray={p.fragile ? "2 6" : "8 8"}
            />
          ))}
        </svg>
        {iles.map((i) => {
          const actif = i.id === sel.id;
          return (
            <button
              key={i.id}
              type="button"
              onClick={() => setChoix(i.id)}
              aria-pressed={actif}
              aria-label={`${i.nom}, score ${i.score} sur 100`}
              className={`absolute min-h-14 min-w-[150px] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-2 px-5 py-3 text-center text-papier transition ${
                actif ? "border-papier bg-marque" : "border-ciel bg-[#1c3480] hover:bg-marque/80"
              }`}
              style={{ left: `${i.x}%`, top: `${i.y}%` }}
            >
              <span className="block text-[15px] font-bold">{i.nom}</span>
              <span className="block text-xs text-clair-doux">
                {i.instrument} · {i.score}/100
              </span>
            </button>
          );
        })}
        <div className="absolute bottom-4 left-4 flex flex-wrap gap-4 text-xs text-clair-doux">
          <span>
            <svg width="24" height="6" aria-hidden="true" className="mr-1 inline">
              <line x1="0" y1="3" x2="24" y2="3" stroke="#6baed5" strokeWidth="2" strokeDasharray="4 4" />
            </svg>
            Pont solide (flux maîtrisé)
          </span>
          <span>
            <svg width="24" height="6" aria-hidden="true" className="mr-1 inline">
              <line x1="0" y1="3" x2="24" y2="3" stroke="#e0a84a" strokeWidth="2" strokeDasharray="2 4" />
            </svg>
            Pont fragile (fichier manuel)
          </span>
        </div>
      </div>

      <aside aria-live="polite" className="flex flex-[1_1_320px] flex-col gap-4 rounded-2xl border border-trait bg-white p-6">
        <p className="surtitre">{sel.instrument}</p>
        <h2 className="text-2xl font-extrabold">{sel.nom}</h2>
        <div className="flex items-baseline gap-2">
          <span className="text-5xl font-extrabold text-marine">{sel.score}</span>
          <span className="text-sm text-encre-douce">/ 100 · {niveau(sel.score)}</span>
        </div>
        <Barre score={sel.score} fort={sel.score < 50} />
        <h3 className="mt-2 text-[15px] font-bold">Ce qu&apos;Archipel a trouvé</h3>
        {sel.constats.map((c) => (
          <p key={c} className="rounded-lg bg-papier p-3 text-sm">
            {c}
          </p>
        ))}
      </aside>
    </div>
  );
}
