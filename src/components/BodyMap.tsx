import type { PuntoCorpo } from '../types/fragrance';
import { PUNTI_CORPO } from '../data/metadati';
import { cn } from '../lib/utils';
import { useI18n } from '../i18n';

interface Posizione {
  id: PuntoCorpo;
  x: number;
  y: number;
  retro?: boolean;
}

/** Coordinate nel viewBox 0 0 220 560 (silhouette frontale stilizzata). */
const POSIZIONI: Posizione[] = [
  { id: 'dietro_orecchie', x: 72, y: 46, retro: true },
  { id: 'dietro_orecchie', x: 148, y: 46, retro: true },
  { id: 'nuca', x: 110, y: 68, retro: true },
  { id: 'lati_collo', x: 80, y: 98 },
  { id: 'lati_collo', x: 140, y: 98 },
  { id: 'centro_petto', x: 110, y: 136 },
  { id: 'piega_gomito', x: 55, y: 178 },
  { id: 'piega_gomito', x: 165, y: 178 },
  { id: 'polsi', x: 44, y: 258 },
  { id: 'polsi', x: 176, y: 258 },
  { id: 'caviglie', x: 90, y: 498 },
  { id: 'caviglie', x: 130, y: 498 },
];

const BRACCIO_SX =
  'M74 104 C62 108 56 124 52 146 C48 162 46 170 44 180 C40 204 36 230 34 256 C32 270 36 286 44 288 C52 290 54 276 54 262 C56 236 60 206 64 182 C68 160 72 142 80 126 C84 118 82 108 74 104 Z';
const GAMBA_SX =
  'M79 320 L108 322 C107 350 104 380 102 420 C100 452 99 480 98 506 L82 506 C80 480 77 452 75 420 C74 380 74 350 76 322 Z';
const TORSO =
  'M76 102 C86 96 134 96 144 102 C152 120 148 160 141 198 C137 220 133 236 133 252 C139 278 143 300 141 322 L79 322 C77 300 81 278 87 252 C87 236 83 220 79 198 C72 160 68 120 76 102 Z';

export function BodyMap({
  punti = [],
  selezionato = null,
  onSeleziona,
  interattivo = true,
  className,
  descrizione,
}: {
  /** Punti consigliati da evidenziare */
  punti?: PuntoCorpo[];
  selezionato?: PuntoCorpo | null;
  onSeleziona?: (punto: PuntoCorpo) => void;
  interattivo?: boolean;
  className?: string;
  descrizione?: string;
}) {
  const { t, tl } = useI18n();
  return (
    <div className={cn('select-none', className)}>
      <div
        className="relative mx-auto aspect-[220/560] w-full max-w-[250px]"
        role="group"
        aria-label={descrizione ?? t('bodymap.aria')}
      >
        <svg viewBox="0 0 220 560" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="bodymap-glow" cx="50%" cy="38%" r="62%">
              <stop offset="0%" stopColor="rgb(var(--c-brass))" stopOpacity="0.16" />
              <stop offset="100%" stopColor="rgb(var(--c-brass))" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="0" y="0" width="220" height="560" fill="url(#bodymap-glow)" rx="28" />
          <ellipse cx="110" cy="544" rx="64" ry="9" fill="rgb(var(--c-ink))" opacity="0.06" />

          <g
            fill="rgb(var(--c-ink))"
            fillOpacity="0.085"
            stroke="rgb(var(--c-ink))"
            strokeOpacity="0.22"
            strokeWidth="1.1"
            strokeLinejoin="round"
          >
            <path d={BRACCIO_SX} />
            <g transform="translate(220 0) scale(-1 1)">
              <path d={BRACCIO_SX} />
            </g>
            <path d={GAMBA_SX} />
            <g transform="translate(220 0) scale(-1 1)">
              <path d={GAMBA_SX} />
            </g>
            <path d={TORSO} />
            <rect x="99" y="72" width="22" height="30" rx="9" />
            <ellipse cx="110" cy="56" rx="21" ry="25" />
            <ellipse cx="90" cy="518" rx="13" ry="6.5" />
            <ellipse cx="130" cy="518" rx="13" ry="6.5" />
          </g>

          {/* linea tratteggiata di mezzeria per suggerire la simmetria */}
          <line
            x1="110"
            y1="94"
            x2="110"
            y2="318"
            stroke="rgb(var(--c-ink))"
            strokeOpacity="0.1"
            strokeWidth="1"
            strokeDasharray="3 6"
          />
        </svg>

        {POSIZIONI.map((pos, i) => {
          const consigliato = punti.includes(pos.id);
          const attivo = selezionato === pos.id;
          const info = PUNTI_CORPO[pos.id];
          const label = tl(info.label);
          let etichetta = pos.retro ? t('bodymap.etichetta.retro', { label }) : label;
          if (consigliato) etichetta = t('bodymap.etichetta.consigliato', { label: etichetta });
          return (
            <button
              key={`${pos.id}-${i}`}
              type="button"
              disabled={!interattivo}
              onClick={() => onSeleziona?.(pos.id)}
              aria-label={etichetta}
              aria-pressed={interattivo ? attivo : undefined}
              title={t('bodymap.tooltip', { label, zona: tl(info.zona) })}
              style={{ left: `${(pos.x / 220) * 100}%`, top: `${(pos.y / 560) * 100}%` }}
              className={cn(
                'absolute z-10 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-all duration-200 after:absolute after:-inset-1.5 after:content-[""]',
                interattivo ? 'cursor-pointer hover:scale-110' : 'cursor-default',
                consigliato
                  ? 'border-brass bg-brass text-white shadow-soft dark:text-[#1c1813]'
                  : 'border-line bg-raised/95 text-muted',
                pos.retro && 'border-dashed',
                consigliato && pos.retro && 'border-solid',
                attivo && 'scale-110 ring-2 ring-ink ring-offset-2 ring-offset-paper',
              )}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
              {consigliato ? (
                <span
                  className="pointer-events-none absolute inset-0 -z-10 animate-ping rounded-full bg-brass/40"
                  aria-hidden="true"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-brass" aria-hidden="true" /> {t('bodymap.legenda.consigliato')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-line bg-raised" aria-hidden="true" /> {t('bodymap.legenda.facoltativo')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-dashed border-muted" aria-hidden="true" /> {t('bodymap.legenda.zonaPosteriore')}
        </span>
      </div>
    </div>
  );
}
