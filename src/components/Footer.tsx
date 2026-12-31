import { BookOpen, Compass, GitCompare, Heart, SprayCan, Sparkles } from 'lucide-react';
import { useApp } from '../store/AppStore';
import { DISCLAIMER_PREZZI, DISCLAIMER_RESa } from '../data/metadati';
import { useI18n } from '../i18n';
import { Logo } from './Logo';

export function Footer() {
  const { catalogo } = useApp();
  const { t, tl } = useI18n();
  const brand = new Set(catalogo.map((f) => f.brand)).size;

  return (
    <footer className="mt-24 border-t border-line bg-surface/70">
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-brass/70 to-transparent" aria-hidden="true" />
      <div className="wrap grid grid-cols-1 gap-10 py-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <a href="#/catalogo" className="inline-flex items-center gap-2.5">
            <Logo className="h-10 w-auto text-brass drop-shadow-[0_2px_10px_rgba(196,152,54,0.32)]" />
            <span className="flex flex-col gap-1">
              <span className="text-gilded font-display text-3xl font-semibold leading-none tracking-tight">Sillage</span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted">
                {t('brand.sottotitolo')}
              </span>
            </span>
          </a>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
            {t('footer.descrizione', { fragranze: catalogo.length, maison: brand })}
          </p>
          <p className="mt-4 rounded-2xl border border-brass/30 bg-raised/70 px-4 py-3 text-xs leading-relaxed text-muted">
            <strong className="font-semibold text-ink">{t('footer.notaPrezziTitolo')}</strong> {tl(DISCLAIMER_PREZZI)}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted">{tl(DISCLAIMER_RESa)}</p>
        </div>

        <div className="md:col-span-3">
          <p className="eyebrow mb-3">{t('footer.esplora')}</p>
          <ul className="space-y-2.5 text-sm text-muted">
            <li>
              <a className="inline-flex items-center gap-2 transition-colors hover:text-ink" href="#/catalogo">
                <BookOpen className="h-4 w-4 text-brass/80" aria-hidden="true" /> {t('nav.catalogo')}
              </a>
            </li>
            <li>
              <a className="inline-flex items-center gap-2 transition-colors hover:text-ink" href="#/routine">
                <Compass className="h-4 w-4 text-brass/80" aria-hidden="true" /> {t('nav.routine')}
              </a>
            </li>
            <li>
              <a className="inline-flex items-center gap-2 transition-colors hover:text-ink" href="#/quiz">
                <Sparkles className="h-4 w-4 text-brass/80" aria-hidden="true" /> {t('footer.linkQuiz')}
              </a>
            </li>
            <li>
              <a className="inline-flex items-center gap-2 transition-colors hover:text-ink" href="#/collezione">
                <Heart className="h-4 w-4 text-brass/80" aria-hidden="true" /> {t('footer.linkCollezione')}
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <p className="eyebrow mb-3">{t('footer.strumenti')}</p>
          <ul className="space-y-2.5 text-sm text-muted">
            <li>
              <a className="inline-flex items-center gap-2 transition-colors hover:text-ink" href="#/calcolatore">
                <SprayCan className="h-4 w-4 text-brass/80" aria-hidden="true" /> {t('footer.linkCalcolatore')}
              </a>
            </li>
            <li>
              <a className="inline-flex items-center gap-2 transition-colors hover:text-ink" href="#/confronta">
                <GitCompare className="h-4 w-4 text-brass/80" aria-hidden="true" /> {t('footer.linkConfronta')}
              </a>
            </li>
            <li>
              <a className="inline-flex items-center gap-2 transition-colors hover:text-ink" href="#/collezione?tab=strumenti">
                <BookOpen className="h-4 w-4 text-brass/80" aria-hidden="true" /> {t('footer.linkImporta')}
              </a>
            </li>
          </ul>
          <p className="mt-5 text-xs leading-relaxed text-muted">{t('footer.localStorage')}</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">{t('footer.creditoRail')}</p>
        </div>
      </div>
      <div className="relative border-t border-line/70">
        <div
          className="pointer-events-none absolute inset-x-0 -top-px mx-auto h-px w-44 bg-gradient-to-r from-transparent via-brass/70 to-transparent"
          aria-hidden="true"
        />
        <div className="wrap flex flex-col items-start justify-between gap-2 py-5 text-xs text-muted sm:flex-row sm:items-center">
          <p className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rotate-45 rounded-[1px] bg-brass/80" aria-hidden="true" />
            {t('footer.copyright', { anno: new Date().getFullYear() })}
          </p>
          <p>{t('footer.marchi')}</p>
        </div>
      </div>
    </footer>
  );
}
