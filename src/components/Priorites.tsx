"use client";

import { useState } from "react";

export function Priorites({ items }: { items: { titre: string; detail: string }[] }) {
  const [faites, setFaites] = useState<Set<number>>(new Set());

  const basculer = (i: number) =>
    setFaites((prev) => {
      const s = new Set(prev);
      if (s.has(i)) s.delete(i);
      else s.add(i);
      return s;
    });

  return (
    <ul className="flex flex-col gap-3">
      {items.map((p, i) => (
        <li key={p.titre}>
          <label className="flex cursor-pointer items-start gap-3 rounded-lg bg-papier p-4">
            <input
              type="checkbox"
              className="mt-0.5 size-5 accent-marque"
              checked={faites.has(i)}
              onChange={() => basculer(i)}
            />
            <span>
              <b className={faites.has(i) ? "line-through opacity-60" : ""}>{p.titre}</b>
              {faites.has(i) && <span className="ml-2 text-sm font-semibold text-marque">fait</span>}
              <br />
              <span className="text-sm text-encre-douce">{p.detail}</span>
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}
