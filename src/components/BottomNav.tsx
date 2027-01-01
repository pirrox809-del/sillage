import { BookOpen, Compass, Heart, SprayCan, Sparkles } from 'lucide-react';
import { useRoute } from '../lib/router';
import { useApp } from '../store/AppStore';
import { useI18n, type Chiave } from '../i18n';
import { cn } from '../lib/utils';

interface Voce {
  path: string;
  chiave: Chiave;
  icon: typeof BookOpen;
  match: (path: string) => boolean;
}

const VOCI: Voce[] = [
  {
    path: '/catalogo',
    chiave: 'nav.catalogo',
    icon: BookOpen,
    match: (p) => p === '/catalogo' || p === '/' || p.startsWith('/profumo'),
  },
  { path: '/routine', chiave: 'nav.routine', icon: Compass, match: (p) => p === '/routine' },
  { path: '/calcolatore', chiave: 'nav.calcolatore', icon: SprayCan, match: (p) => p === '/calcolatore' },
  { path: '/quiz', chiave: 'nav.quiz', icon: Sparkles, match: (p) => p === '/quiz' },
  { path: '/collezione', chiave: 'nav.collezione', icon: Heart, match: (p) => p === '/collezione' },
];

/**
 * Barra di navigazione inferiore per smartphone e tablet (sotto xl):
 * le cinque sezioni principali sempre sotto il pollice, con area di rispetto
 * per la barra gesti del sistema. Su desktop resta la nav dell'header.
 */
export function BottomNav() {
  const route = useRoute();
  const { preferiti, collezione, catalogo } = useApp();
  const { t } = useI18n();

  const esistenti = new Set(catalogo.map((f) => f.id));
  const numCollezione = new Set([
    ...preferiti.filter((id) => esistenti.has(id)),
    ...Object.keys(collezione).filter((id) => esistenti.has(id)),
  ]).size;

  return (
    <nav className="bottom-nav xl:hidden" aria-label={t('nav.principaleMobile')}>
      <div className="bottom-nav__inner wrap">
        {VOCI.map((v) => {
          const attivo = v.match(route.path);
          const Icona = v.icon;
          const badge = v.path === '/collezione' ? numCollezione : 0;
          return (
            <a
              key={v.path}
              href={`#${v.path}`}
              aria-current={attivo ? 'page' : undefined}
              className={cn('bottom-nav__voce', attivo && 'is-attiva')}
            >
              <span className="bottom-nav__icona">
                <Icona className="h-[19px] w-[19px]" aria-hidden="true" />
                {badge > 0 ? (
                  <span className="bottom-nav__badge" aria-label={t('nav.elementi', { n: badge })}>
                    {badge > 99 ? '99+' : badge}
                  </span>
                ) : null}
              </span>
              <span className="bottom-nav__etichetta">{t(v.chiave)}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
