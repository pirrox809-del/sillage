import { useEffect, useRef } from 'react';
import { LanguageProvider, useI18n } from './i18n';
import { AppProvider } from './store/AppStore';
import { useRoute } from './lib/router';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Toasts } from './components/Toasts';
import { CursoreProfumo } from './components/CursoreProfumo';
import { FlowFieldBackground } from './components/ui/flow-field-background';
import { GlassFilter } from './components/ui/liquid-glass-button';
import { Catalogo } from './pages/Catalogo';
import { Dashboard } from './pages/Dashboard';
import { Routine } from './pages/Routine';
import { Calcolatore } from './pages/Calcolatore';
import { Quiz } from './pages/Quiz';
import { Confronta } from './pages/Confronta';
import { Collezione } from './pages/Collezione';
import { NonTrovata } from './pages/NonTrovata';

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
          particleCount={560}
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
      <GlassFilter />
      <Header />
      <div className="relative z-10 flex flex-1 flex-col">
        <main id="contenuto" tabIndex={-1} className="flex-1 outline-none">
          <Pagina path={route.path} />
        </main>
        <Footer />
      </div>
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
