/**
 * Symbole Archipel — un « A » posé sur deux îles, traversé par la mer,
 * surmonté de l'étoile du phare : en avance sur le temps.
 * © 2026 IDEAL Consulting.
 */
export function SymboleArchipel({ taille = 36, titre = "Archipel" }: { taille?: number; titre?: string }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 64 64" {...(titre ? { role: "img", "aria-label": titre } : { "aria-hidden": true })}>
      <defs>
        <linearGradient id="arch-fond" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1c3480" />
          <stop offset="1" stopColor="#0a1640" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="url(#arch-fond)" />
      <path d="M17 49 L32 18 L47 49" fill="none" stroke="#f6f8fc" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22.5 38.5 q4.75 -3.6 9.5 0 t9.5 0" fill="none" stroke="#6baed5" strokeWidth="3.4" strokeLinecap="round" />
      <ellipse cx="17" cy="52.5" rx="7" ry="2.2" fill="#6baed5" />
      <ellipse cx="47" cy="52.5" rx="7" ry="2.2" fill="#6baed5" />
      <path d="M32 5 L33.6 9.4 L38 11 L33.6 12.6 L32 17 L30.4 12.6 L26 11 L30.4 9.4 Z" fill="#6baed5" />
    </svg>
  );
}
