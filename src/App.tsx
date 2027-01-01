import { lazy, Suspense, useEffect, useRef } from 'react';
import { LanguageProvider, useI18n } from './i18n';
import { AppProvider } from './store/AppStore';
import { useRoute } from './lib/router';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Toasts } from './components/Toasts';
import { CursoreProfumo } from './components/CursoreProfumo';
import { BottomNav } from './components/BottomNav';
import { FlowFieldBackground } from './components/ui/flow-field-background';
import { Catalogo } from './pages/Catalogo';
import { NonTrovata } from './pages/NonTrovata';

/*
 * Ogni pagina oltre al catalogo arriva in un chunk separato: all'avvio si scarica
 * solo ciò che serve alla prima schermata. Dashboard e Confronta portano con sé i
 * grafici (recharts) solo quando vengono davvero aperte.
 */
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const Routine = lazy(() => import('./pages/Routine').then((m) => ({ default: m.Routine })));
const Calcolatore = lazy(() => import('./pages/Calcolatore').then((m) => ({ default: m.Calcolatore })));
const Quiz = lazy(() => import('./pages/Quiz').then((m) => ({ default: m.Quiz })));
const Confronta = lazy(() => import('./pages/Confronta').then((m) => ({ default: m.Confronta })));
const Collezione = lazy(() => import('./pages/Collezione').then((m) => ({ default: m.Collezione })));

function Pagina({ path }: { path: string }) {
  if (path === '/' || path === '/catalogo') return <Catalogo />;
  if (path.startsWith('/profumo/')) {
    const id = decodeURIComponent(path.slice('/profumo/'.length));
    return <Dashboard key={id} id={id} />;
  }
  if (path === '/routine') return <Routine />;
  if (path === '/calcolatore') return <Calcolatore />;
  if (path === '/quiz') return <Quiz />;
  if (path === '/confronta') return <Confronta />;
  if (path === '/collezione') return <Collezione />;
  return <NonTrovata />;
}

/** Segnaposto statico mentre arriva il chunk della pagina: nessuna animazione. */
function CaricamentoPagina() {
  return (
    <div className="wrap py-12" aria-hidden="true">
      <div className="h-3 w-32 rounded-full bg-ink/10" />
      <div className="mt-4 h-9 w-72 max-w-full rounded-full bg-ink/10" />
      <div className="mt-8 h-44 w-full rounded-3xl border border-line bg-surface/70" />
    </div>
  );
}

function Guscio() {
  const route = useRoute();
  const { t } = useI18n();
  const primoRender = useRef(true);
  const pathPrecedente = useRef(route.path);

  useEffect(() => {
    if (primoRender.current) {
      primoRender.current = false;
      return;
    }
    if (pathPrecedente.current !== route.path) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    pathPrecedente.current = route.path;
  }, [route.path]);

  return (
    <div className="relative flex min-h-screen flex-col">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <FlowFieldBackground
          className="h-full w-full"
          speed={0.65}
          trailOpacity={0.085}
          particleCount={420}
        />
      </div>
      <a
        href="#contenuto"
        onClick={(e) => {
          e.preventDefault();
          const main = document.getElementById('contenuto');
          main?.focus();
          main?.scrollIntoView({ behavior: 'smooth' });
        }}
        className="sr-only z-[100] rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t('app.saltaContenuto')}
      </a>
      <Header />
      <div className="relative z-10 flex flex-1 flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] xl:pb-0">
        <main id="contenuto" tabIndex={-1} className="flex-1 outline-none">
          <Suspense fallback={<CaricamentoPagina />}>
            <Pagina path={route.path} />
          </Suspense>
        </main>
        <Footer />
      </div>
      <BottomNav />
      <Toasts />
      <CursoreProfumo />
    </div>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <AppProvider>
        <Guscio />
      </AppProvider>
    </LanguageProvider>
  );
}
