import type { ReactNode } from 'react';
import type { Fragrance } from '../types/fragrance';
import { FAMIGLIE_INFO } from '../data/metadati';
import { cn, rgba } from '../lib/utils';
import { BottleImage } from './BottleImage';

interface Props {
  fragranza: Fragrance;
  zoomAttivo?: boolean;
  className?: string;
  children?: ReactNode;
}

/**
 * Cornice fotografica della scheda profumo: foto del flacone ad alta
 * risoluzione su fondale con alone del colore accento e ombra a terra.
 * `children` ospita badge, pulsante zoom e didascalia della Dashboard.
 */
export function BottleStage({ fragranza, zoomAttivo = false, className, children }: Props) {
  const accent =
    fragranza.immagine?.colore_accento || FAMIGLIE_INFO[fragranza.famiglia_principale]?.colore || '#B08D57';
  const sfondo = `radial-gradient(120% 90% at 50% 12%, ${rgba(accent, 0.26)} 0%, ${rgba(accent, 0.1)} 46%, ${rgba(accent, 0.04)} 100%)`;

  return (
    <div
      className={cn(
        'cornice-oro group relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] border border-brass/35 before:pointer-events-none before:absolute before:inset-x-12 before:top-0 before:z-10 before:h-px before:bg-gradient-to-r before:from-transparent before:via-brass/80 before:to-transparent',
        className,
      )}
      style={{ backgroundColor: rgba(accent, 0.08) }}
    >
      <div className="pointer-events-none absolute inset-0" style={{ background: sfondo }} aria-hidden="true" />
      <div
        className="pointer-events-none absolute bottom-[5%] left-1/2 z-[1] h-[3.6%] w-[56%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.34),rgba(0,0,0,0.12)_55%,transparent)] blur-[2px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-2.5 z-[3] rounded-[1.55rem] border border-brass/35"
        aria-hidden="true"
      />
      <BottleImage fragranza={fragranza} zoomAttivo={zoomAttivo} eager hero className="relative z-[2] rounded-none" />
      {children}
    </div>
  );
}

export default BottleStage;
