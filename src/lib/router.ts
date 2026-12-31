import { useEffect, useState } from 'react';

export interface Route {
  path: string;
  query: URLSearchParams;
  raw: string;
}

const EVENTO = 'sillage:navigazione';

function parseHash(): Route {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart = ''] = raw.split('?');
  const path = pathPart && pathPart.startsWith('/') ? pathPart : `/${pathPart || ''}`;
  return {
    path: path.length > 1 ? path.replace(/\/+$/, '') : '/',
    query: new URLSearchParams(queryPart),
    raw,
  };
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() =>
    typeof window === 'undefined' ? { path: '/', query: new URLSearchParams(), raw: '/' } : parseHash(),
  );

  useEffect(() => {
    const update = () => setRoute(parseHash());
    window.addEventListener('hashchange', update);
    window.addEventListener(EVENTO, update);
    return () => {
      window.removeEventListener('hashchange', update);
      window.removeEventListener(EVENTO, update);
    };
  }, []);

  return route;
}

/** Naviga verso un percorso hash (es. "/catalogo?q=vaniglia"). */
export function navigate(to: string, opts: { replace?: boolean; keepScroll?: boolean } = {}): void {
  const clean = to.startsWith('/') ? to : `/${to}`;
  const target = `#${clean}`;
  if (opts.replace) {
    const url = `${window.location.pathname}${window.location.search}${target}`;
    window.history.replaceState(null, '', url);
    window.dispatchEvent(new Event(EVENTO));
  } else if (window.location.hash === target) {
    window.dispatchEvent(new Event(EVENTO));
  } else {
    window.location.hash = target;
  }
  if (!opts.keepScroll) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

/** Costruisce una URL hash con parametri. */
export function buildPath(path: string, params?: Record<string, string | undefined | null> | URLSearchParams): string {
  const sp = params instanceof URLSearchParams ? new URLSearchParams(params) : new URLSearchParams();
  if (params && !(params instanceof URLSearchParams)) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') sp.set(k, v);
    }
  }
  const qs = sp.toString();
  return qs ? `${path}?${qs}` : path;
}

export function hrefPer(path: string, params?: Record<string, string | undefined | null> | URLSearchParams): string {
  return `#${buildPath(path, params)}`;
}
