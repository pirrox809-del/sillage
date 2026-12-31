interface LogoProps {
  className?: string;
  /** Colore dei ritagli (finestra, riflessi). Default: colore carta del tema. */
  cutout?: string;
}

/**
 * Marchio Sillage: flacone stilizzato con tappo sferico, collare, spalle
 * morbide e finestra ad arco. Monocromatico (currentColor) con ritagli nel
 * colore dello sfondo, così segue il tema chiaro/scuro.
 */
export function Logo({ className, cutout = 'rgb(var(--c-paper))' }: LogoProps) {
  return (
    <svg
      viewBox="17 5 30 50"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
      style={{ color: 'currentColor' }}
    >
      {/* tappo sferico, collare e corpo */}
      <circle cx="32" cy="12.75" r="5.65" fill="currentColor" />
      <rect x="25.1" y="18.35" width="13.8" height="2.35" rx="1.175" fill="currentColor" />
      <path
        d="M27.9 20.7h8.2v3.2c0 2 1 2.8 3 3.6l2.6 1c1.7.7 2.8 2.2 2.8 4v18.3c0 1.5-1.2 2.7-2.7 2.7H22.2c-1.5 0-2.7-1.2-2.7-2.7V32.5c0-1.8 1.1-3.3 2.8-4l2.6-1c2-.8 3-1.6 3-3.6v-3.2Z"
        fill="currentColor"
      />
      {/* riflesso sul tappo */}
      <path d="M28.55 11.55c.3-1.8 1.65-3 3.6-3.1" stroke={cutout} strokeWidth="0.85" strokeLinecap="round" />
      {/* riflesso lungo il fianco sinistro */}
      <path
        d="M29.25 22.7c0 2.75-.95 3.85-3.4 4.85l-2.2.9c-1.1.5-1.6 1.45-1.6 2.85v18.75"
        stroke={cutout}
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      {/* finestra ad arco: cornice e vetro */}
      <path
        d="M26.95 49.25V37.2a5.05 5.05 0 0 1 10.1 0v12.05H26.95Z"
        stroke={cutout}
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path d="M28.55 47.65V37.2a3.45 3.45 0 0 1 6.9 0v10.45h-6.9Z" fill={cutout} />
    </svg>
  );
}
