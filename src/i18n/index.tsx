import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
import type { ContenutiLingua } from './content/tipi';
import { ROUTINE_IT, type ContenutiRoutine } from '../data/routine';
import { impostaLocale } from '../lib/utils';

export type { Lingua, LinguaInfo } from './config';
export { LINGUE } from './config';
export type Chiave = keyof typeof it;

type Variabili = Record<string, string | number>;

interface PacchettoLingua {
  dizionario: Record<string, string>;
  frasi: Record<string, string>;
  descrizioni: Record<string, string>;
  routine: ContenutiRoutine;
}

/* ------------------------------------------------------------------ */
/* Stato di modulo: usato anche dalle funzioni pure (lib/*)            */
/* ------------------------------------------------------------------ */

let linguaAttiva: Lingua = LINGUA_DEFAULT;
let dizionarioAttivo: Record<string, string> = it;
let frasiAttive: Record<string, string> = {};
let descrizioniAttive: Record<string, string> = {};
let routineAttiva: ContenutiRoutine = ROUTINE_IT;
let pluraleAttivo: Intl.PluralRules = new Intl.PluralRules(infoLingua(LINGUA_DEFAULT).locale);

const pacchetti = new Map<Lingua, PacchettoLingua>();
const caricamenti = new Map<Lingua, Promise<PacchettoLingua>>();

/*
 * Le lingue diverse dall'italiano vivono in chunk separati: all'avvio si scarica
 * solo l'italiano (più il pacchetto della lingua salvata, se diversa). Il primo
 * passaggio a una lingua ne carica il dizionario, le frasi, le descrizioni e la
 * routine una sola volta, poi resta in cache per i cambi successivi.
 */
function caricaPacchetto(lingua: Lingua): Promise<PacchettoLingua> {
  const inCache = pacchetti.get(lingua);
  if (inCache) return Promise.resolve(inCache);
  const inCorso = caricamenti.get(lingua);
  if (inCorso) return inCorso;

  const promessa = (async (): Promise<PacchettoLingua> => {
    if (lingua === 'it') return { dizionario: it, frasi: {}, descrizioni: {}, routine: ROUTINE_IT };
    const [modDizionario, modContenuti, modRoutine] = await Promise.all([
      import(`./locales/${lingua}.ts`),
      import(`./content/${lingua}.ts`),
      import(`./content/routine.${lingua}.ts`),
    ]);
    const dizionario = { ...it, ...(modDizionario.default as Record<string, string>) };
    const contenuti = modContenuti.default as ContenutiLingua;
    const pacchetto: PacchettoLingua = {
      dizionario,
      frasi: contenuti.frasi ?? {},
      descrizioni: contenuti.descrizioni ?? {},
      routine: modRoutine.default as ContenutiRoutine,
    };
    pacchetti.set(lingua, pacchetto);
    return pacchetto;
  })();

  caricamenti.set(lingua, promessa);
  promessa.catch(() => caricamenti.delete(lingua));
  return promessa;
}

/** Scarica in anticipo il pacchetto di una lingua (hover o apertura del selettore). */
export function precaricaLingua(lingua: Lingua): void {
  if (lingua === 'it' || pacchetti.has(lingua)) return;
  void caricaPacchetto(lingua).catch(() => undefined);
}

function attiva(lingua: Lingua, pacchetto: PacchettoLingua): void {
  linguaAttiva = lingua;
  const info = infoLingua(lingua);
  impostaLocale(info.locale);
  pluraleAttivo = new Intl.PluralRules(info.locale);
  dizionarioAttivo = pacchetto.dizionario;
  frasiAttive = pacchetto.frasi;
  descrizioniAttive = pacchetto.descrizioni;
  routineAttiva = pacchetto.routine;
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

function pacchettoIniziale(lingua: Lingua): PacchettoLingua | null {
  if (lingua === 'it') return { dizionario: it, frasi: {}, descrizioni: {}, routine: ROUTINE_IT };
  return pacchetti.get(lingua) ?? null;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const iniziale = useMemo<Lingua>(() => linguaSalvata() ?? LINGUA_DEFAULT, []);
  const [lingua, setLinguaState] = useState<Lingua>(iniziale);
  const [pronta, setPronta] = useState<boolean>(() => iniziale === 'it');
  const ultimaRichiesta = useRef<Lingua>(iniziale);

  // Applica il pacchetto alla prima renderizzazione utile (italiano: subito).
  const pacchettoCorrente = pacchetti.get(lingua) ?? null;
  if (pronta) {
    attiva(lingua, lingua === 'it' ? { dizionario: it, frasi: {}, descrizioni: {}, routine: ROUTINE_IT } : pacchettoCorrente!);
  }

  // Lingua salvata diversa dall'italiano: carica il chunk prima di mostrare l'app.
  useEffect(() => {
    if (pronta) return;
    let annullato = false;
    caricaPacchetto(lingua).then(
      (pacchetto) => {
        if (annullato) return;
        pacchetti.set(lingua, pacchetto);
        attiva(lingua, pacchetto);
        startTransition(() => setPronta(true));
      },
      () => {
        if (annullato) return;
        attiva('it', { dizionario: it, frasi: {}, descrizioni: {}, routine: ROUTINE_IT });
        startTransition(() => {
          setLinguaState('it');
          setPronta(true);
        });
      },
    );
    return () => {
      annullato = true;
    };
  }, [lingua, pronta]);

  useEffect(() => {
    if (!pronta) return;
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
  }, [lingua, pronta]);

  const setLingua = useCallback(
    (nuova: Lingua) => {
      if (!LINGUE.some((l) => l.code === nuova)) return;
      if (nuova === ultimaRichiesta.current) return;
      ultimaRichiesta.current = nuova;
      const pronto = pacchettoIniziale(nuova);
      if (pronto) {
        attiva(nuova, pronto);
        // Transizione interrompibile: la UI resta reattiva mentre i componenti si aggiornano.
        startTransition(() => setLinguaState(nuova));
        return;
      }
      // Pacchetto non ancora in memoria: caricalo e poi applica in un'unica transizione.
      void caricaPacchetto(nuova)
        .then((pacchetto) => {
          // Se nel frattempo l'utente ha già scelto altro, prevale l'ultima scelta.
          if (ultimaRichiesta.current !== nuova) return;
          attiva(nuova, pacchetto);
          startTransition(() => setLinguaState(nuova));
        })
        .catch(() => undefined);
    },
    [],
  );

  const pacchetto = pacchetti.get(lingua) ?? null;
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
    // `pacchetto` cambia quando arriva il chunk di una lingua: ricalcola routine e wrapper.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lingua, pacchetto, setLingua],
  );

  if (!pronta) return null;
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n deve essere usato dentro <LanguageProvider>');
  return ctx;
}
