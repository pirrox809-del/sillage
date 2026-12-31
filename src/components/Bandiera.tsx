import type { ReactNode } from 'react';
import type { Lingua } from '../i18n/config';
import { cn } from '../lib/utils';

interface Props {
  lingua: Lingua;
  /** Dimensioni e arrotondamento; default 18×12 px (proporzione 3:2). */
  className?: string;
}

/** Stella a cinque punte: coordinate per un <polygon>. */
function stella(cx: number, cy: number, r: number, rot = -Math.PI / 2): string {
  const punti: string[] = [];
  for (let i = 0; i < 10; i++) {
    const raggio = i % 2 === 0 ? r : r * 0.42;
    const angolo = rot + (i * Math.PI) / 5;
    punti.push(`${(cx + Math.cos(angolo) * raggio).toFixed(2)},${(cy + Math.sin(angolo) * raggio).toFixed(2)}`);
  }
  return punti.join(' ');
}

const DISEGNI: Record<Lingua, ReactNode> = {
  it: (
    <>
      <rect width="24" height="16" fill="#009246" />
      <rect x="8" width="8" height="16" fill="#ffffff" />
      <rect x="16" width="8" height="16" fill="#ce2b37" />
    </>
  ),
  en: (
    <>
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0 24 16 M24 0 0 16" stroke="#ffffff" strokeWidth="3.4" fill="none" />
      <path d="M0 0 24 16 M24 0 0 16" stroke="#c8102e" strokeWidth="1.5" fill="none" />
      <path d="M12 0V16 M0 8H24" stroke="#ffffff" strokeWidth="5.6" fill="none" />
      <path d="M12 0V16 M0 8H24" stroke="#c8102e" strokeWidth="3.2" fill="none" />
    </>
  ),
  fr: (
    <>
      <rect width="24" height="16" fill="#0055a4" />
      <rect x="8" width="8" height="16" fill="#ffffff" />
      <rect x="16" width="8" height="16" fill="#ef4135" />
    </>
  ),
  es: (
    <>
      <rect width="24" height="16" fill="#aa151b" />
      <rect y="4" width="24" height="8" fill="#f1bf00" />
    </>
  ),
  de: (
    <>
      <rect width="24" height="16" fill="#000000" />
      <rect y="5.34" width="24" height="5.33" fill="#dd0000" />
      <rect y="10.67" width="24" height="5.33" fill="#ffce00" />
    </>
  ),
  pt: (
    <>
      <rect width="24" height="16" fill="#ff0000" />
      <rect width="9.6" height="16" fill="#006600" />
      <circle cx="9.6" cy="8" r="3.3" fill="none" stroke="#ffd700" strokeWidth="1.3" />
      <rect x="8.15" y="6.2" width="2.9" height="3.6" rx="0.9" fill="#ffffff" stroke="#ffd700" strokeWidth="0.5" />
      <rect x="8.85" y="6.7" width="1.5" height="2.3" rx="0.4" fill="#ff0000" />
      <circle cx="9.6" cy="7.85" r="0.35" fill="#ffffff" />
    </>
  ),
  ar: (
    <>
      <rect width="24" height="16" fill="#006c35" />
      <path
        d="M5.4 4.5c1.2-.8 2.2-.5 3.2 0s2 .6 3-.1 1.9-.6 2.9 0 1.9.5 2.8-.1"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path d="M6 6.5h11.5" fill="none" stroke="#ffffff" strokeWidth="0.85" strokeLinecap="round" strokeDasharray="0.9 0.9" />
      <rect x="4.8" y="11" width="13.4" height="1.35" rx="0.68" fill="#ffffff" />
      <rect x="16.3" y="10.3" width="1.2" height="2.75" rx="0.35" fill="#ffffff" />
      <rect x="18.1" y="11.2" width="1.7" height="0.95" rx="0.45" fill="#ffffff" />
    </>
  ),
  ja: (
    <>
      <rect width="24" height="16" fill="#ffffff" />
      <circle cx="12" cy="8" r="4.4" fill="#bc002d" />
    </>
  ),
  zh: (
    <>
      <rect width="24" height="16" fill="#de2910" />
      <polygon points={stella(4.8, 4.4, 2.8)} fill="#ffde00" />
      <polygon points={stella(8.9, 1.8, 0.95, -0.5)} fill="#ffde00" />
      <polygon points={stella(10.5, 3.2, 0.95, -0.2)} fill="#ffde00" />
      <polygon points={stella(10.5, 5.2, 0.95, 0.2)} fill="#ffde00" />
      <polygon points={stella(8.9, 6.6, 0.95, 0.5)} fill="#ffde00" />
    </>
  ),
};

/**
 * Bandiera della lingua in SVG (nessuna dipendenza, resa nitida su ogni schermo).
 * Decorativa: il nome della lingua è sempre presente come testo accanto.
 */
export function Bandiera({ lingua, className }: Props) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-3 w-[18px] shrink-0 overflow-hidden rounded-[2px] ring-1 ring-black/15 dark:ring-white/25',
        className,
      )}
    >
      <svg viewBox="0 0 24 16" className="block h-full w-full" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">
        {DISEGNI[lingua]}
      </svg>
    </span>
  );
}

export default Bandiera;
