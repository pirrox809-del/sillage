import { useEffect, useId, useState } from 'react';
import type { Fragrance } from '../types/fragrance';
import { FAMIGLIE_INFO } from '../data/metadati';
import { cn, hashString, initials, rgba } from '../lib/utils';
import { useI18n } from '../i18n';

interface Props {
  fragranza: Fragrance;
  className?: string;
  /** Dimensione del monogramma/label */
  compatta?: boolean;
  /** Zoom opzionale (dashboard) */
  zoomAttivo?: boolean;
  eager?: boolean;
  /** Foto grande per la cornice della scheda profumo */
  hero?: boolean;
}

/**
 * Immagine del flacone con fallback grafico elegante:
 * silhouette SVG del flacone, colore della famiglia olfattiva, liquido colorato
 * e monogramma del brand. Usata quando `immagine.url` è vuota o non carica.
 */
export function BottleImage({ fragranza, className, compatta = false, zoomAttivo = false, eager = false, hero = false }: Props) {
  const { t } = useI18n();
  const [errore, setErrore] = useState(false);
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const accent = fragranza.immagine?.colore_accento || FAMIGLIE_INFO[fragranza.famiglia_principale]?.colore || '#B08D57';
  const url = fragranza.immagine?.url?.trim();

  useEffect(() => {
    setErrore(false);
  }, [url]);

  const sfondo = `radial-gradient(120% 90% at 50% 12%, ${rgba(accent, 0.26)} 0%, ${rgba(accent, 0.1)} 46%, ${rgba(accent, 0.04)} 100%)`;

  if (url && !errore) {
    return (
      <div
        className={cn(
          'relative flex aspect-[4/5] w-full items-center justify-center',
          hero ? 'overflow-visible' : 'overflow-hidden',
          className,
        )}
        style={{ background: sfondo }}
      >
        <img
          src={url}
          alt={
            fragranza.immagine.alt ||
            t('grafici.altFlacone', { nome: fragranza.nome, brand: fragranza.brand })
          }
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setErrore(true)}
          className={cn(
            'object-contain transition-transform duration-700 ease-out',
            hero
              ? 'h-[90%] w-[90%] drop-shadow-[0_26px_30px_rgba(0,0,0,0.26)]'
              : 'h-[82%] w-[82%] drop-shadow-[0_18px_22px_rgba(0,0,0,0.22)]',
            zoomAttivo ? 'scale-125 cursor-zoom-out' : 'group-hover:scale-[1.04]',
          )}
        />
      </div>
    );
  }

  const variante = hashString(fragranza.id) % 4;
  const monogramma = initials(fragranza.brand, 2);
  const liquidoTop = variante === 0 ? 122 : variante === 1 ? 112 : variante === 2 ? 120 : 126;
  const bodyPath =
    variante === 0
      ? 'M68 94 H132 Q150 94 150 112 V208 Q150 226 132 226 H68 Q50 226 50 208 V112 Q50 94 68 94 Z'
      : variante === 1
        ? 'M66 86 H134 Q142 86 142 96 V214 Q142 226 130 226 H70 Q58 226 58 214 V96 Q58 86 66 86 Z'
        : variante === 2
          ? 'M100 90 C132 90 152 116 152 160 C152 204 132 232 100 232 C68 232 48 204 48 160 C48 116 68 90 100 90 Z'
          : 'M68 92 H132 Q144 92 140 108 L132 124 Q128 142 122 156 Q114 178 132 190 Q144 200 142 214 Q140 230 122 230 H78 Q60 230 58 214 Q56 200 68 190 Q86 178 78 156 Q72 142 68 124 L60 108 Q56 92 68 92 Z';

  const cap =
    variante === 2 ? (
      <g>
        <rect x="86" y="64" width="28" height="20" rx="4" fill="#3a332b" />
        <ellipse cx="100" cy="52" rx="24" ry="19" fill="#4b4237" />
        <ellipse cx="93" cy="45" rx="8" ry="5" fill="#ffffff" opacity="0.22" />
        <rect x="84" y="84" width="32" height="8" rx="3" fill="#c9a97b" />
      </g>
    ) : variante === 1 ? (
      <g>
        <rect x="88" y="70" width="24" height="18" rx="3" fill="#d9c7a8" opacity="0.75" />
        <rect x="80" y="34" width="40" height="38" rx="5" fill="#3a332b" />
        <rect x="84" y="38" width="6" height="30" rx="3" fill="#ffffff" opacity="0.18" />
        <rect x="80" y="68" width="40" height="5" rx="2" fill="#c9a97b" />
      </g>
    ) : (
      <g>
        <rect x="89" y="68" width="22" height="28" rx="3" fill="#d9c7a8" opacity="0.75" />
        <rect x="80" y="38" width="40" height="34" rx="7" fill="#3a332b" />
        <rect x="85" y="42" width="7" height="26" rx="3.5" fill="#ffffff" opacity="0.18" />
        <rect x="80" y="68" width="40" height="5" rx="2" fill="#c9a97b" />
      </g>
    );

  return (
    <div
      className={cn(
        'relative flex aspect-[4/5] w-full items-center justify-center',
        hero ? 'overflow-visible' : 'overflow-hidden',
        className,
      )}
      style={{ background: sfondo }}
      role="img"
      aria-label={
        fragranza.immagine?.alt || t('grafici.altFlaconeStilizzato', { nome: fragranza.nome, brand: fragranza.brand })
      }
    >
      <svg
        viewBox="0 0 200 260"
        className={cn(
          'transition-transform duration-700 ease-out',
          hero ? 'h-[92%] w-[92%]' : 'h-[88%] w-[88%]',
          zoomAttivo ? 'scale-125' : 'group-hover:scale-[1.04] group-hover:-rotate-1',
        )}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`liquido-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={rgba(accent, 0.92)} />
            <stop offset="55%" stopColor={rgba(accent, 0.78)} />
            <stop offset="100%" stopColor="#1d1813" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id={`vetro-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
            <stop offset="35%" stopColor="#ffffff" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.04" />
          </linearGradient>
          <clipPath id={`corpo-${uid}`}>
            <path d={bodyPath} />
          </clipPath>
          <radialGradient id={`ombra-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* ombra a terra */}
        <ellipse cx="100" cy="240" rx="58" ry="9" fill={`url(#ombra-${uid})`} />

        {/* corpo in vetro */}
        <path d={bodyPath} fill={`url(#vetro-${uid})`} stroke="rgba(255,255,255,0.6)" strokeWidth="1.4" />

        {/* liquido colorato ritagliato dal corpo */}
        <g clipPath={`url(#corpo-${uid})`}>
          <rect x="36" y={liquidoTop} width="128" height="140" fill={`url(#liquido-${uid})`} />
          <rect x="36" y={liquidoTop} width="128" height="4" fill="#ffffff" opacity="0.3" />
          <ellipse cx="76" cy={liquidoTop + 26} rx="10" ry="34" fill="#ffffff" opacity="0.12" />
          {/* etichetta */}
          <rect
            x={compatta ? 64 : 62}
            y={compatta ? 150 : 148}
            width={compatta ? 72 : 76}
            height={compatta ? 44 : 48}
            rx="6"
            fill="#f7f1e6"
            opacity="0.94"
          />
          <text
            x="100"
            y={compatta ? 173 : 172}
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize={compatta ? 19 : 21}
            fontWeight="600"
            fill="#2a241d"
            letterSpacing="1"
          >
            {monogramma}
          </text>
          <line x1="84" y1={compatta ? 181 : 181} x2="116" y2={compatta ? 181 : 181} stroke="#b08d57" strokeWidth="1.2" />
          <text
            x="100"
            y={compatta ? 190 : 191}
            textAnchor="middle"
            fontFamily="Inter, Arial, sans-serif"
            fontSize="5.6"
            letterSpacing="1.6"
            fill="#6b5d4c"
          >
            {fragranza.concentrazione.toUpperCase()}
          </text>
        </g>

        {/* riflesso vetro */}
        <path d={bodyPath} fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="1.4" />
        <path
          d="M66 108 C62 140 62 176 68 204"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.4"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* tappo e collo */}
        {cap}
      </svg>
    </div>
  );
}
