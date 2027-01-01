import { useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  GitCompare,
  Heart,
  Menu,
  SprayCan,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp, useTema } from '../store/AppStore';
import { useRoute } from '../lib/router';
import { cn } from '../lib/utils';
import { useI18n, type Chiave } from '../i18n';
import { Logo } from './Logo';
import { SkyToggle } from './ui/sky-toggle';
import { LanguageSwitcher } from './LanguageSwitcher';

interface Voce {
  path: string;
  chiave: Chiave;
  icon: typeof BookOpen;
  match: (path: string) => boolean;
}

const VOCI: Voce[] = [
  { path: '/catalogo', chiave: 'nav.catalogo', icon: BookOpen, match: (p) => p === '/catalogo' || p === '/' || p.startsWith('/profumo') },
  { path: '/routine', chiave: 'nav.routine', icon: Compass, match: (p) => p === '/routine' },
  { path: '/calcolatore', chiave: 'nav.calcolatore', icon: SprayCan, match: (p) => p === '/calcolatore' },
  { path: '/quiz', chiave: 'nav.quiz', icon: Sparkles, match: (p) => p === '/quiz' },
  { path: '/confronta', chiave: 'nav.confronta', icon: GitCompare, match: (p) => p === '/confronta' },
  { path: '/collezione', chiave: 'nav.collezione', icon: Heart, match: (p) => p === '/collezione' },
];

export function Header() {
  const { confronto, preferiti, collezione, catalogo } = useApp();
  const { tema, toggleTema } = useTema();
  const { t } = useI18n();
  const route = useRoute();
  const [aperto, setAperto] = useState(false);

  const esistenti = new Set(catalogo.map((f) => f.id));
  const numConfronto = confronto.filter((id) => esistenti.has(id)).length;
  const numCollezione = new Set([
    ...preferiti.filter((id) => esistenti.has(id)),
    ...Object.keys(collezione).filter((id) => esistenti.has(id)),
  ]).size;

  useEffect(() => {
    setAperto(false);
  }, [route.path, route.raw]);

  useEffect(() => {
    if (!aperto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAperto(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [aperto]);

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-paper/95 after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-gradient-to-r after:from-transparent after:via-brass/70 after:to-transparent">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <a href="#/catalogo" className="group flex shrink-0 items-center gap-2.5" title={t('header.vaiCatalogo')}>
          <Logo className="h-9 w-auto text-brass drop-shadow-[0_2px_10px_rgba(196,152,54,0.35)] transition-transform duration-300 group-hover:-rotate-6" />
          <span className="flex flex-col leading-none">
            <span className="text-gilded font-display text-[22px] font-semibold tracking-tight">Sillage</span>
            <span className="mt-0.5 hidden text-[10px] font-medium uppercase tracking-[0.24em] text-muted sm:block">
              {t('brand.sottotitolo')}
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label={t('nav.principale')}>
          {VOCI.map((v) => {
            const attivo = v.match(route.path);
            const Icona = v.icon;
            const badge = v.path === '/confronta' ? numConfronto : v.path === '/collezione' ? numCollezione : 0;
            return (
              <a
                key={v.path}
                href={`#${v.path}`}
                aria-current={attivo ? 'page' : undefined}
                className={cn(
                  'relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-medium transition-all duration-200',
                  attivo ? 'bg-ink text-paper shadow-soft ring-1 ring-brass/50' : 'text-muted hover:bg-brass/10 hover:text-ink',
                )}
              >
                <Icona className="h-[15px] w-[15px]" aria-hidden="true" />
                <span>{t(v.chiave)}</span>
                {badge > 0 ? (
                  <span
                    className={cn(
                      'ms-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-semibold leading-none tabular-nums',
                      attivo ? 'bg-brass text-white dark:text-[#1c1813]' : 'bg-brass/15 text-brass',
                    )}
                    aria-label={t('nav.elementi', { n: badge })}
                  >
                    {badge}
                  </span>
                ) : null}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <LanguageSwitcher />
          <SkyToggle
            checked={tema === 'dark'}
            onCheckedChange={() => toggleTema()}
            label={t('tema.scuro')}
            title={tema === 'dark' ? t('tema.passaChiaro') : t('tema.passaScuro')}
          />
          <button
            type="button"
            className="icon-btn xl:hidden"
            aria-label={aperto ? t('header.chiudiMenu') : t('header.apriMenu')}
            aria-expanded={aperto}
            aria-controls="menu-mobile"
            onClick={() => setAperto((v) => !v)}
          >
            {aperto ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {aperto ? (
        <div
          id="menu-mobile"
          className="absolute inset-x-0 top-full max-h-[calc(100vh-4rem)] animate-fade-in overflow-y-auto border-b border-line bg-paper shadow-lift xl:hidden"
        >
          <nav className="wrap grid grid-cols-1 gap-1 py-4" aria-label={t('nav.principaleMobile')}>
            {VOCI.map((v) => {
              const attivo = v.match(route.path);
              const Icona = v.icon;
              const badge = v.path === '/confronta' ? numConfronto : v.path === '/collezione' ? numCollezione : 0;
              return (
                <a
                  key={v.path}
                  href={`#${v.path}`}
                  aria-current={attivo ? 'page' : undefined}
                  className={cn(
                    'flex items-center justify-between rounded-2xl px-4 py-3 text-[15px] font-medium transition-colors',
                    attivo ? 'bg-ink text-paper' : 'text-ink hover:bg-ink/5',
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icona className="h-[18px] w-[18px]" aria-hidden="true" />
                    {t(v.chiave)}
                  </span>
                  {badge > 0 ? (
                    <span
                      className={cn(
                        'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums',
                        attivo ? 'bg-brass text-white dark:text-[#1c1813]' : 'bg-brass/15 text-brass',
                      )}
                    >
                      {badge}
                    </span>
                  ) : null}
                </a>
              );
            })}
            <LanguageSwitcher variante="menu" />
          </nav>
        </div>
      ) : null}
    </header>
  );
}
