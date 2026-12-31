import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  CHIAVE_LINGUA,
  LINGUE,
  LINGUA_DEFAULT,
  infoLingua,
  linguaSalvata,
  type Lingua,
  type LinguaInfo,
} from './config';
import it from './locales/it';
import { ALTRE_LINGUE } from './locales';
import { CONTENUTI } from './content';
import { ROUTINE_IT, type ContenutiRoutine } from '../data/routine';
import routineEn from './content/routine.en';
import routineFr from './content/routine.fr';
import routineEs from './content/routine.es';
import routineDe from './content/routine.de';
import routinePt from './content/routine.pt';
import routineAr from './content/routine.ar';
import routineJa from './content/routine.ja';
import routineZh from './content/routine.zh';
import { impostaLocale } from '../lib/utils';

export type { Lingua, LinguaInfo } from './config';
export { LINGUE } from './config';
export type Chiave = keyof typeof it;

type Variabili = Record<string, string | number>;

/* ------------------------------------------------------------------ */
/* Stato di modulo: usato anche dalle funzioni pure (lib/*)            */
/* ------------------------------------------------------------------ */

let linguaAttiva: Lingua = LINGUA_DEFAULT;
let dizionarioAttivo: Record<string, string> = it;
let frasiAttive: Record<string, string> = {};
let descrizioniAttive: Record<string, string> = {};
let routineAttiva: ContenutiRoutine = ROUTINE_IT;
let pluraleAttivo: Intl.PluralRules = new Intl.PluralRules(infoLingua(LINGUA_DEFAULT).locale);

const ROUTINE_LINGUE: Record<Exclude<Lingua, 'it'>, ContenutiRoutine> = {
  en: routineEn,
  fr: routineFr,
  es: routineEs,
  de: routineDe,
  pt: routinePt,
  ar: routineAr,
  ja: routineJa,
  zh: routineZh,
};

function attiva(lingua: Lingua): void {
  if (lingua === linguaAttiva && dizionarioAttivo !== it) return;
  linguaAttiva = lingua;
  const info = infoLingua(lingua);
  impostaLocale(info.locale);
  pluraleAttivo = new Intl.PluralRules(info.locale);
  dizionarioAttivo = lingua === 'it' ? it : ({ ...it, ...(ALTRE_LINGUE[lingua] ?? {}) } as Record<string, string>);
  const contenuti = CONTENUTI[lingua];
  frasiAttive = lingua === 'it' ? {} : (contenuti.frasi ?? {});
  descrizioniAttive = lingua === 'it' ? {} : (contenuti.descrizioni ?? {});
  routineAttiva = lingua === 'it' ? ROUTINE_IT : (ROUTINE_LINGUE[lingua] ?? ROUTINE_IT);
}

/** Lingua attualmente attiva (per cache e ordinamenti nelle funzioni pure). */
export function getLingua(): Lingua {
  return linguaAttiva;
}

/* ------------------------------------------------------------------ */
/* Traduzione                                                          */
/* ------------------------------------------------------------------ */

/**
 * Traduce una chiave del dizionario.
 * Se `vars.n` è presente e la chiave ha varianti plurali (`chiave_one`, `chiave_other`, …)
 * sceglie la forma secondo Intl.PluralRules della lingua attiva.
 */
export function t(chiave: Chiave | string, vars?: Variabili): string {
  let testo: string | undefined;
  if (vars && typeof vars.n === 'number') {
    const cat = pluraleAttivo.select(vars.n);
    const specifica = dizionarioAttivo[`${chiave}_${cat}`];
    const altra = dizionarioAttivo[`${chiave}_other`];
    if (specifica !== undefined) testo = specifica;
    else if (altra !== undefined) testo = altra;
  }
  if (testo === undefined) {
    testo = dizionarioAttivo[chiave] ?? (it as Record<string, string>)[chiave] ?? chiave;
  }
  if (vars) {
    testo = testo.replace(/\{(\w+)\}/g, (match, nome: string) => (nome in vars ? String(vars[nome]) : match));
  }
  return testo;
}

/**
 * Traduce una frase canonica del dataset o dei metadati (italiano → lingua attiva).
 * Se la frase non è ancora tradotta restituisce l'originale.
 */
export function tl(testo: string): string {
  return frasiAttive[testo] ?? testo;
}

/** Traduce la descrizione breve di una fragranza per id. */
export function td(id: string, fallback: string): string {
  return descrizioniAttive[id] ?? tl(fallback);
}

/* ------------------------------------------------------------------ */
/* Contest React                                                       */
/* ------------------------------------------------------------------ */

export interface I18nContextValue {
  lingua: Lingua;
  info: LinguaInfo;
  lingue: LinguaInfo[];
  setLingua: (lingua: Lingua) => void;
  t: typeof t;
  tl: typeof tl;
  td: typeof td;
  routine: ContenutiRoutine;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lingua, setLinguaState] = useState<Lingua>(() => linguaSalvata() ?? LINGUA_DEFAULT);

  // Aggiorna lo stato di modulo prima di renderizzare i figli.
  attiva(lingua);

  useEffect(() => {
    const info = infoLingua(lingua);
    const root = document.documentElement;
    root.lang = info.code;
    root.dir = info.dir;
    root.dataset.lang = info.code;
    try {
      localStorage.setItem(CHIAVE_LINGUA, JSON.stringify(lingua));
    } catch {
      /* quota piena o storage disabilitato: la lingua resta in memoria */
    }
  }, [lingua]);

  const setLingua = useCallback((nuova: Lingua) => {
    if (LINGUE.some((l) => l.code === nuova)) setLinguaState(nuova);
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({
      lingua,
      info: infoLingua(lingua),
      lingue: LINGUE,
      setLingua,
      // Wrapper con identità nuova a ogni cambio lingua: useEffect(..., [t]) si ri-esegue.
      t: (chiave, vars) => t(chiave, vars),
      tl: (testo) => tl(testo),
      td: (id, fallback) => td(id, fallback),
      routine: routineAttiva,
    }),
    [lingua, setLingua],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n deve essere usato dentro <LanguageProvider>');
  return ctx;
}
