import Link from "next/link";

const LIENS = [
  { href: "/", label: "Cockpit" },
  { href: "/carte", label: "Carte" },
  { href: "/diagnostic", label: "Diagnostic" },
  { href: "/horizon", label: "Horizon" },
] as const;

export function Entete({ actif, entreprise }: { actif: string; entreprise?: string }) {
  return (
    <header className="bg-marine text-papier">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-6 px-8 py-4">
        <Link href="/" className="flex items-center gap-3 text-papier no-underline">
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
            <ellipse cx="10" cy="20" rx="7" ry="4" fill="#5368b3" />
            <ellipse cx="22" cy="14" rx="8" ry="5" fill="#6baed5" />
            <path d="M10 20 Q16 10 22 14" stroke="#f6f8fc" strokeWidth="1.5" fill="none" strokeDasharray="2 2" />
          </svg>
          <span className="text-xl font-extrabold tracking-wide">Archipel</span>
        </Link>
        <nav aria-label="Navigation principale" className="flex flex-1 flex-wrap gap-1">
          {LIENS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={actif === l.href ? "page" : undefined}
              className={
                actif === l.href
                  ? "rounded-lg bg-ciel/20 px-4 py-2.5 text-sm font-semibold text-papier"
                  : "px-4 py-2.5 text-sm text-clair-doux hover:text-papier"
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
