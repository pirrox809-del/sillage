import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Fragrance } from '../types/fragrance';
import { CATALOGO_BASE } from '../data';
import { t } from '../i18n';

export type StatoCollezione = 'posseduto' | 'wishlist';
export type Tema = 'light' | 'dark';

export const COMPARE_MAX = 4;
export const COMPARE_MIN = 2;

const CHIAVI = {
  tema: 'sillage.theme',
  preferiti: 'sillage.preferiti',
  collezione: 'sillage.collezione',
  confronto: 'sillage.confronto',
  custom: 'sillage.catalogo-custom',
  ultimaRicerca: 'sillage.ultima-ricerca-catalogo',
  checklist: 'sillage.checklist-autenticita',
} as const;

function leggi<T>(chiave: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(chiave);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function scrivi(chiave: string, valore: unknown): void {
  try {
    localStorage.setItem(chiave, JSON.stringify(valore));
  } catch {
    /* quota piena o storage disabilitato: lo stato resta in memoria */
  }
}

function temaIniziale(): Tema {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

interface Toast {
  id: number;
  testo: string;
}

interface TemaContextValue {
  tema: Tema;
  toggleTema: () => void;
}

const TemaContext = createContext<TemaContextValue | null>(null);

/**
 * Il tema vive in un contesto separato: cambiare chiaro/scuro ri-renderizza solo
 * l'interruttore e l'header, non tutte le pagine e le schede.
 * Durante il cambio si sospendono le transizioni CSS (classe `tema-cambio`):
 * i colori passano in un solo fotogramma, senza animazioni diffuse.
 */
export function TemaProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>(temaIniziale);
  const pulizia = useRef<number[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', tema === 'dark');
    scrivi(CHIAVI.tema, tema);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', tema === 'dark' ? '#12100e' : '#f5f1e9');
  }, [tema]);

  useEffect(
    () => () => {
      for (const id of pulizia.current) window.clearTimeout(id);
      document.documentElement.classList.remove('tema-cambio');
    },
    [],
  );

  const toggleTema = useCallback(() => {
    const root = document.documentElement;
    root.classList.add('tema-cambio');
    for (const id of pulizia.current) window.clearTimeout(id);
    pulizia.current = [];
    // Due fotogrammi coprono il repaint del cambio; poi le transizioni tornano attive.
    pulizia.current.push(
      window.setTimeout(() => {
        root.classList.remove('tema-cambio');
        pulizia.current = [];
      }, 140),
    );
    setTema((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo<TemaContextValue>(() => ({ tema, toggleTema }), [tema, toggleTema]);
  return <TemaContext.Provider value={value}>{children}</TemaContext.Provider>;
}

export function useTema(): TemaContextValue {
  const ctx = useContext(TemaContext);
  if (!ctx) throw new Error('useTema deve essere usato dentro <TemaProvider>');
  return ctx;
}

interface AppContextValue {
  catalogo: Fragrance[];
  preferiti: string[];
  isPreferito: (id: string) => boolean;
  togglePreferito: (id: string, silenzioso?: boolean) => boolean;
  collezione: Record<string, StatoCollezione>;
  statoCollezione: (id: string) => StatoCollezione | null;
  toggleCollezione: (id: string, stato: StatoCollezione) => void;
  rimuoviDaCollezione: (id: string) => void;
  confronto: string[];
  isInConfronto: (id: string) => boolean;
  toggleConfronto: (id: string) => 'added' | 'removed' | 'full';
  svuotaConfronto: () => void;
  rimuoviDalConfronto: (id: string) => void;
  custom: Fragrance[];
  aggiungiCustom: (lista: Fragrance[]) => { aggiunti: number; ignorati: number };
  rimuoviCustom: (id: string) => void;
  ultimaRicerca: string;
  setUltimaRicerca: (qs: string) => void;
  checklist: Record<string, boolean>;
  setChecklistVoce: (id: string, indice: number, valore: boolean) => void;
  toasts: Toast[];
  notify: (testo: string) => void;
  chiudiToast: (id: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [preferiti, setPreferiti] = useState<string[]>(() => {
    const v = leggi<unknown>(CHIAVI.preferiti, []);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  });
  const [collezione, setCollezione] = useState<Record<string, StatoCollezione>>(() => {
    const v = leggi<unknown>(CHIAVI.collezione, {});
    if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
    const out: Record<string, StatoCollezione> = {};
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      if (val === 'posseduto' || val === 'wishlist') out[k] = val;
    }
    return out;
  });
  const [confronto, setConfronto] = useState<string[]>(() => {
    const v = leggi<unknown>(CHIAVI.confronto, []);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, COMPARE_MAX) : [];
  });
  const [custom, setCustom] = useState<Fragrance[]>(() => {
    const v = leggi<unknown>(CHIAVI.custom, []);
    return Array.isArray(v) ? (v as Fragrance[]).filter((x) => x && typeof x.id === 'string') : [];
  });
  const [ultimaRicerca, setUltimaRicercaState] = useState<string>(() => {
    try {
      return localStorage.getItem(CHIAVI.ultimaRicerca) ?? '';
    } catch {
      return '';
    }
  });
  const [checklist, setChecklist] = useState<Record<string, boolean>>(() => {
    const v = leggi<unknown>(CHIAVI.checklist, {});
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, boolean>) : {};
  });
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const timerRef = useRef<number[]>([]);

  useEffect(() => {
    scrivi(CHIAVI.preferiti, preferiti);
  }, [preferiti]);
  useEffect(() => {
    scrivi(CHIAVI.collezione, collezione);
  }, [collezione]);
  useEffect(() => {
    scrivi(CHIAVI.confronto, confronto);
  }, [confronto]);
  useEffect(() => {
    scrivi(CHIAVI.custom, custom);
  }, [custom]);
  useEffect(() => {
    scrivi(CHIAVI.checklist, checklist);
  }, [checklist]);
  useEffect(() => {
    try {
      if (ultimaRicerca) localStorage.setItem(CHIAVI.ultimaRicerca, ultimaRicerca);
    } catch {
      /* ignora */
    }
  }, [ultimaRicerca]);
  useEffect(
    () => () => {
      for (const id of timerRef.current) window.clearTimeout(id);
    },
    [],
  );

  const notify = useCallback((testo: string) => {
    toastId.current += 1;
    const id = toastId.current;
    setToasts((prev) => [...prev.slice(-2), { id, testo }]);
    const timer = window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
    timerRef.current.push(timer);
  }, []);

  const chiudiToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const isPreferito = useCallback((id: string) => preferiti.includes(id), [preferiti]);

  const togglePreferito = useCallback(
    (id: string, silenzioso = false) => {
      const già = preferiti.includes(id);
      setPreferiti(già ? preferiti.filter((x) => x !== id) : [...preferiti, id]);
      if (!silenzioso) notify(già ? t('toast.preferitoRimosso') : t('toast.preferitoAggiunto'));
      return !già;
    },
    [preferiti, notify],
  );

  const statoCollezione = useCallback((id: string) => collezione[id] ?? null, [collezione]);

  const toggleCollezione = useCallback(
    (id: string, stato: StatoCollezione) => {
      const attuale = collezione[id];
      if (attuale === stato) {
        const copia = { ...collezione };
        delete copia[id];
        setCollezione(copia);
        notify(stato === 'posseduto' ? t('toast.possedutoRimosso') : t('toast.wishlistRimossa'));
      } else {
        setCollezione({ ...collezione, [id]: stato });
        notify(stato === 'posseduto' ? t('toast.possedutoAggiunto') : t('toast.wishlistAggiunta'));
      }
    },
    [collezione, notify],
  );

  const rimuoviDaCollezione = useCallback(
    (id: string) => {
      if (!collezione[id]) return;
      const copia = { ...collezione };
      delete copia[id];
      setCollezione(copia);
    },
    [collezione],
  );

  const isInConfronto = useCallback((id: string) => confronto.includes(id), [confronto]);

  const toggleConfronto = useCallback(
    (id: string): 'added' | 'removed' | 'full' => {
      if (confronto.includes(id)) {
        setConfronto(confronto.filter((x) => x !== id));
        return 'removed';
      }
      if (confronto.length >= COMPARE_MAX) {
        notify(t('toast.confrontoPieno', { max: COMPARE_MAX }));
        return 'full';
      }
      setConfronto([...confronto, id]);
      return 'added';
    },
    [confronto, notify],
  );

  const svuotaConfronto = useCallback(() => setConfronto([]), []);
  const rimuoviDalConfronto = useCallback((id: string) => {
    setConfronto((prev) => prev.filter((x) => x !== id));
  }, []);

  const catalogo = useMemo(() => {
    const baseIds = new Set(CATALOGO_BASE.map((f) => f.id));
    const customPuliti = custom.filter((f) => !baseIds.has(f.id));
    return [...customPuliti, ...CATALOGO_BASE];
  }, [custom]);

  const aggiungiCustom = useCallback(
    (lista: Fragrance[]) => {
      const esistenti = new Set(catalogo.map((f) => f.id));
      const nuovi: Fragrance[] = [];
      let ignorati = 0;
      for (const f of lista) {
        if (esistenti.has(f.id)) {
          ignorati += 1;
          continue;
        }
        esistenti.add(f.id);
        nuovi.push({ ...f, _custom: true });
      }
      if (nuovi.length) setCustom((prev) => [...nuovi, ...prev]);
      return { aggiunti: nuovi.length, ignorati };
    },
    [catalogo],
  );

  const rimuoviCustom = useCallback(
    (id: string) => {
      setCustom((prev) => prev.filter((f) => f.id !== id));
      setPreferiti((prev) => prev.filter((x) => x !== id));
      setConfronto((prev) => prev.filter((x) => x !== id));
      setCollezione((prev) => {
        if (!(id in prev)) return prev;
        const copia = { ...prev };
        delete copia[id];
        return copia;
      });
    },
    [],
  );

  const setUltimaRicerca = useCallback((qs: string) => {
    setUltimaRicercaState(qs);
    try {
      if (qs) localStorage.setItem(CHIAVI.ultimaRicerca, qs);
    } catch {
      /* ignora */
    }
  }, []);

  const setChecklistVoce = useCallback((id: string, indice: number, valore: boolean) => {
    setChecklist((prev) => ({ ...prev, [`${id}:${indice}`]: valore }));
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      catalogo,
      preferiti,
      isPreferito,
      togglePreferito,
      collezione,
      statoCollezione,
      toggleCollezione,
      rimuoviDaCollezione,
      confronto,
      isInConfronto,
      toggleConfronto,
      svuotaConfronto,
      rimuoviDalConfronto,
      custom,
      aggiungiCustom,
      rimuoviCustom,
      ultimaRicerca,
      setUltimaRicerca,
      checklist,
      setChecklistVoce,
      toasts,
      notify,
      chiudiToast,
    }),
    [
      catalogo,
      preferiti,
      isPreferito,
      togglePreferito,
      collezione,
      statoCollezione,
      toggleCollezione,
      rimuoviDaCollezione,
      confronto,
      isInConfronto,
      toggleConfronto,
      svuotaConfronto,
      rimuoviDalConfronto,
      custom,
      aggiungiCustom,
      rimuoviCustom,
      ultimaRicerca,
      setUltimaRicerca,
      checklist,
      setChecklistVoce,
      toasts,
      notify,
      chiudiToast,
    ],
  );

  return (
    <TemaProvider>
      <AppContext.Provider value={value}>{children}</AppContext.Provider>
    </TemaProvider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve essere usato dentro <AppProvider>');
  return ctx;
}
