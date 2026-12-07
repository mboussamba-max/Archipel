import Link from "next/link";
import { SymboleArchipel } from "./Logo";

const LIENS = [
  { href: "/", label: "Cockpit" },
  { href: "/carte", label: "Carte vivante" },
  { href: "/diagnostic", label: "Diagnostic" },
  { href: "/horizon", label: "Horizon" },
  { href: "/projet", label: "Projet" },
] as const;

export function Entete({ actif, entreprise }: { actif: string; entreprise?: string }) {
  return (
    <header className="bg-marine text-papier">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 sm:px-8 sm:py-4">
        <Link href="/" className="flex items-center gap-3 text-papier no-underline">
          <SymboleArchipel taille={36} titre="" />
          <span className="text-xl font-extrabold tracking-wide">Archipel</span>
        </Link>
        <nav aria-label="Navigation principale" className="order-last -mx-2 flex w-full gap-1 overflow-x-auto sm:order-none sm:mx-0 sm:w-auto sm:flex-1">
          {LIENS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={actif === l.href ? "page" : undefined}
              className={
                actif === l.href
                  ? "rounded-lg bg-ciel/20 px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-papier"
                  : "px-4 py-2.5 text-sm whitespace-nowrap text-clair-doux hover:text-papier"
              }
            >
              {l.label}
            </Link>
          ))}
        </nav>
        {entreprise && <span className="text-sm text-clair-doux">{entreprise}</span>}
      </div>
    </header>
  );
}

export function PiedDePage({ note }: { note?: string }) {
  return (
    <footer className="flex flex-wrap justify-between gap-2 pt-2 text-xs text-encre-douce">
      <span>© 2026 IDEAL Consulting · Archipel</span>
      <span>{note ?? "Connexions en lecture seule · données chiffrées"}</span>
    </footer>
  );
}

export function Barre({ score, fort = false }: { score: number; fort?: boolean }) {
  return (
    <div className="h-2 rounded-full bg-brume" role="presentation">
      <div className={`h-2 rounded-full ${fort ? "bg-marine" : "bg-marque"}`} style={{ width: `${score}%` }} />
    </div>
  );
}
