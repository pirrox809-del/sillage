import { Bookmark, Check, GitCompare, Heart } from 'lucide-react';
import type { Fragrance } from '../types/fragrance';
import { FAMIGLIE_INFO } from '../data/metadati';
import {
  badgeConcentrazione,
  euroPerMl,
  linkProfilo,
  prezzoPartenza,
} from '../lib/fragrance';
import { cn, formatEuro, rgba } from '../lib/utils';
import { useApp } from '../store/AppStore';
import { useI18n } from '../i18n';
import { BottleImage } from './BottleImage';
import { IndicatoreLongevita, IndicatoreScia } from './ui';

interface Props {
  fragranza: Fragrance;
  className?: string;
  /** Mostra il punteggio di affinità (usato dal Quiz olfattivo) */
  affinita?: number;
  /** Mostra i pulsanti Possiedo / Wishlist direttamente sulla card */
  azioniCollezione?: boolean;
}

const COLORI_FASCIA: Record<string, string> = {
  Lusso: 'bg-ink text-paper',
  Designer: 'bg-brass/15 text-brass',
  Medio: 'bg-sage/15 text-sage',
  Economico: 'bg-amber/15 text-amber',
};

export function FragranceCard({ fragranza: f, className, affinita, azioniCollezione = false }: Props) {
  const {
    isPreferito,
    togglePreferito,
    isInConfronto,
    toggleConfronto,
    statoCollezione,
    toggleCollezione,
    notify,
  } = useApp();
  const { t, tl, td } = useI18n();

  const preferito = isPreferito(f.id);
  const inConfronto = isInConfronto(f.id);
  const stato = statoCollezione(f.id);
  const accento = f.immagine?.colore_accento || FAMIGLIE_INFO[f.famiglia_principale]?.colore || '#B08D57';
  const prezzo = prezzoPartenza(f);
  const perMl = euroPerMl(f);

  const onConfronto = () => {
    const esito = toggleConfronto(f.id);
    if (esito === 'added') notify(t('card.aggiuntoConfronto'));
    else if (esito === 'removed') notify(t('card.rimossoConfronto'));
  };

  return (
    <article
      className={cn(
        'group relative flex min-w-0 flex-col rounded-3xl border border-line bg-surface duration-300 before:pointer-events-none before:absolute before:inset-x-10 before:top-0 before:z-20 before:h-px before:bg-gradient-to-r before:from-transparent before:via-brass/80 before:to-transparent [transition:transform_280ms_ease,border-color_200ms_ease,box-shadow_280ms_ease] lg:hover:-translate-y-1 lg:hover:border-brass/50 lg:hover:shadow-lift',
        className,
      )}
      style={{ ['--accento' as string]: accento }}
    >
      {/* Immagine + badge + azioni rapide */}
      <div className="relative overflow-hidden rounded-t-[calc(1.5rem-1px)] border-b border-brass/20">
        <BottleImage fragranza={f} className="rounded-none" />

        <div className="pointer-events-none absolute start-3 top-3 z-10 flex flex-wrap gap-1.5">
          <span className="badge bg-ink/90 text-paper">{badgeConcentrazione(f)}</span>
          {f._custom ? <span className="badge bg-sage text-white">{t('card.importato')}</span> : null}
        </div>

        <div className="pointer-events-none absolute end-3 top-3 z-10">
          <span
            className={cn(
              'badge border border-line/60 shadow-sm',
              COLORI_FASCIA[f.fascia_prezzo] ?? 'bg-raised text-ink',
            )}
          >
            {tl(f.fascia_prezzo)}
          </span>
        </div>

        <div className="absolute bottom-3 end-3 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => togglePreferito(f.id)}
            className={cn('icon-btn', preferito && 'icon-btn-active')}
            aria-pressed={preferito}
            aria-label={
              preferito ? t('card.rimuoviPreferiti', { nome: f.nome }) : t('card.aggiungiPreferiti', { nome: f.nome })
            }
            title={preferito ? t('card.rimuoviPreferitiBreve') : t('card.aggiungiPreferitiBreve')}
          >
            <Heart className={cn('h-4 w-4', preferito && 'fill-current')} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onConfronto}
            className={cn('icon-btn', inConfronto && 'icon-btn-active')}
            aria-pressed={inConfronto}
            aria-label={
              inConfronto ? t('card.rimuoviConfronto', { nome: f.nome }) : t('card.aggiungiConfronto', { nome: f.nome })
            }
            title={inConfronto ? t('card.rimuoviConfrontoBreve') : t('card.aggiungiConfrontoBreve')}
          >
            <GitCompare className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Contenuto */}
      <div className="flex flex-1 flex-col p-5">
        {affinita !== undefined ? (
          <div className="mb-3 flex items-center gap-3">
            <span className="badge shrink-0 bg-brass text-white dark:text-[#1c1813]">
              {t('card.affinita', { valore: Math.round(affinita) })}
            </span>
            <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
              <span
                className="block h-full rounded-full bg-brass transition-all duration-700"
                style={{ width: `${Math.max(4, Math.min(100, affinita))}%` }}
              />
            </span>
          </div>
        ) : null}

        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
          <span
            className="inline-block h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: rgba(accento, 0.95) }}
            aria-hidden="true"
          />
          <span className="truncate">{f.brand}</span>
        </div>

        <h3 className="mt-1.5 font-display text-[22px] font-medium leading-snug tracking-tight text-ink">
          <a
            href={linkProfilo(f)}
            className="outline-none after:absolute after:inset-0 after:z-[1] after:rounded-3xl after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-brass"
          >
            {f.nome}
          </a>
        </h3>

        <p className="mt-1 text-[13px] leading-snug text-muted">
          <span className="font-medium text-ink/80">{tl(f.famiglia_principale)}</span>
          <span aria-hidden="true"> · </span>
          {tl(f.sottofamiglia)}
        </p>

        <p className="mt-2.5 line-clamp-2 text-[13px] leading-relaxed text-muted">{td(f.id, f.descrizione_breve)}</p>

        <div className="mt-4 flex items-end justify-between gap-3 border-t border-brass/20 pt-4">
          <div>
            <p className="font-display text-xl font-semibold leading-none text-ink">
              {prezzo > 0 ? t('card.daPrezzo', { prezzo: formatEuro(prezzo) }) : '—'}
            </p>
            <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
              {perMl > 0 ? `${formatEuro(perMl, 2)}/ml` : t('card.prezzoNd')}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span className="flex items-center gap-2 text-[11px] text-muted">
              <span className="uppercase tracking-[0.08em]">{t('card.longevita')}</span>
              <IndicatoreLongevita punteggio={f.metriche.punteggio_longevita} />
            </span>
            <span className="flex items-center gap-2 text-[11px] text-muted">
              <span className="uppercase tracking-[0.08em]">{t('card.scia')}</span>
              <IndicatoreScia punteggio={f.metriche.punteggio_scia} />
            </span>
          </div>
        </div>

        {azioniCollezione ? (
          <div className="relative z-10 mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => toggleCollezione(f.id, 'posseduto')}
              aria-pressed={stato === 'posseduto'}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium transition-colors',
                stato === 'posseduto'
                  ? 'border-sage bg-sage text-white'
                  : 'border-line bg-raised/70 text-ink hover:border-sage/60 hover:bg-sage/10',
              )}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {t('card.possiedo')}
            </button>
            <button
              type="button"
              onClick={() => toggleCollezione(f.id, 'wishlist')}
              aria-pressed={stato === 'wishlist'}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium transition-colors',
                stato === 'wishlist'
                  ? 'border-brass bg-brass text-white dark:text-[#1c1813]'
                  : 'border-line bg-raised/70 text-ink hover:border-brass/60 hover:bg-brass/10',
              )}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              {t('card.wishlist')}
            </button>
          </div>
        ) : null}
      </div>
    </article>
  );
}
