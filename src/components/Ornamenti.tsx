import type { CSSProperties } from 'react';
import { cn } from '../lib/utils';

/**
 * Filigrana dorata: due trattini sfumati e una losanga centrale.
 * Puramente decorativa (nascosta alle tecnologie assistive), eredita il
 * colore da `text-brass`/`text-gold` e si adatta a chiaro, scuro e RTL.
 */
export function FiligranaOro({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-brass', className)} aria-hidden="true">
      <span className="h-px w-10 bg-gradient-to-r from-transparent to-current opacity-70 sm:w-14" />
      <svg viewBox="0 0 24 12" className="h-2.5 w-5 shrink-0" fill="none" focusable="false">
        <path d="M12 1.2 14.3 6 12 10.8 9.7 6 12 1.2Z" fill="currentColor" />
        <path d="M1.5 6h5.2M17.3 6h5.2" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.75" />
        <circle cx="7.9" cy="6" r="1.1" fill="currentColor" opacity="0.85" />
        <circle cx="16.1" cy="6" r="1.1" fill="currentColor" opacity="0.85" />
      </svg>
      <span className="h-px w-10 bg-gradient-to-l from-transparent to-current opacity-70 sm:w-14" />
    </span>
  );
}

interface Bottiglia {
  file: string;
  stile: CSSProperties;
  ombra: string;
  /** Larghezza dello stacco a terra sotto il flacone (in % del contenitore). */
  base: number;
  centro: number;
}

/**
 * Disposizione a ripiano: tre flaconi scuri dietro (più alti e piccoli),
 * due davanti appoggiati sulla stessa base. Tutti dritti, senza rotazioni.
 */
const BOTTIGLIE: Bottiglia[] = [
  {
    file: 'dior-sauvage-edp',
    stile: { left: '-10%', bottom: '39%', width: '39%', zIndex: 10 },
    ombra: 'drop-shadow(0 10px 10px rgba(20,14,6,0.2))',
    base: 0.3,
    centro: 9.5,
  },
  {
    file: 'creed-aventus',
    stile: { left: '30.5%', bottom: '39%', width: '39%', zIndex: 11 },
    ombra: 'drop-shadow(0 10px 10px rgba(20,14,6,0.2))',
    base: 0.3,
    centro: 50,
  },
  {
    file: 'chanel-bleu-de-chanel-edp',
    stile: { left: '71%', bottom: '39%', width: '39%', zIndex: 10 },
    ombra: 'drop-shadow(0 10px 10px rgba(20,14,6,0.2))',
    base: 0.3,
    centro: 90.5,
  },
  {
    file: 'bulgari-man-in-black-edp',
    stile: { left: '3%', bottom: '21%', width: '46%', zIndex: 30 },
    ombra: 'drop-shadow(0 16px 15px rgba(20,14,6,0.32))',
    base: 0.36,
    centro: 26,
  },
  {
    file: 'tom-ford-oud-wood',
    stile: { right: '3%', bottom: '21%', width: '46%', zIndex: 31 },
    ombra: 'drop-shadow(0 16px 15px rgba(20,14,6,0.32))',
    base: 0.36,
    centro: 74,
  },
];

/**
 * Mazzo decorativo per l'hero del catalogo: flaconi scuri e neutri del
 * catalogo appoggiati su un ripiano, con quelli dietro più piccoli e rialzati
 * e quelli davanti in primo piano. Solo grafica, nessun testo, nessuna animazione.
 */
export function MazzoProfumi({ className }: { className?: string }) {
  return (
    <div className={cn('relative mx-auto aspect-square w-full', className)} aria-hidden="true">
      <div
        className="pointer-events-none absolute inset-[10%] rounded-full"
        style={{ background: 'radial-gradient(closest-side, rgb(var(--c-gold) / 0.15), transparent)' }}
      />

      <svg viewBox="0 0 320 320" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" focusable="false">
        <circle cx="160" cy="168" r="146" stroke="rgb(var(--c-gold))" strokeWidth="1" strokeDasharray="1 7" strokeLinecap="round" opacity="0.5" />
        <circle cx="160" cy="168" r="122" stroke="rgb(var(--c-gold))" strokeWidth="0.8" opacity="0.25" />
        <g fill="rgb(var(--c-gold-hi))">
          <path d="M0-8 1.7-1.7 8 0 1.7 1.7 0 8-1.7 1.7-8 0-1.7-1.7Z" transform="translate(28 66)" opacity="0.85" />
          <path d="M0-5 1.1-1.1 5 0 1.1 1.1 0 5-1.1 1.1-5 0-1.1-1.1Z" transform="translate(296 88)" opacity="0.75" />
          <circle cx="292" cy="236" r="2" opacity="0.6" />
          <circle cx="24" cy="204" r="1.6" opacity="0.55" />
        </g>
      </svg>

      {/* Ripiano: linea oro con ombra morbida sotto */}
      <div className="pointer-events-none absolute inset-x-[2%] bottom-[19.5%] z-20 h-px bg-gradient-to-r from-transparent via-brass/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-[10%] bottom-[15%] z-0 h-[5%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(20,14,6,0.22),rgba(20,14,6,0.06)_60%,transparent)] blur-[3px]" />

      {/* Stacchi a terra: uno per flacone, alla propria quota */}
      {BOTTIGLIE.map((b) => (
        <div
          key={`base-${b.file}`}
          className="pointer-events-none absolute h-[3.2%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(20,14,6,0.38),rgba(20,14,6,0.12)_58%,transparent)] blur-[1.5px]"
          style={{
            width: `${b.base * 100}%`,
            left: `${b.centro}%`,
            bottom: b.stile.bottom,
            zIndex: (b.stile.zIndex as number) - 1,
          }}
        />
      ))}

      {BOTTIGLIE.map((b) => (
        <div key={b.file} className="absolute" style={b.stile}>
          <img
            src={`./profumi/${b.file}.webp`}
            alt=""
            loading="eager"
            decoding="async"
            draggable={false}
            className="block h-auto w-full select-none object-contain"
            style={{ filter: b.ombra }}
          />
        </div>
      ))}
    </div>
  );
}

export default FiligranaOro;
