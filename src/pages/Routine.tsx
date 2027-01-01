import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  Droplets,
  FlaskConical,
  Flower2,
  Leaf,
  ListChecks,
  MapPin,
  Moon,
  Shirt,
  Snowflake,
  Sparkles,
  SprayCan,
  Sun,
  Thermometer,
  Timer,
  Wind,
  X,
} from 'lucide-react';
import type { Concentrazione, PuntoCorpo } from '../types/fragrance';
import type { ClimaSpruzzi, ContestoSpruzzi } from '../lib/fragrance';
import { CLIMI_SPRUZZI, CONTESTI_SPRUZZI } from '../lib/fragrance';
import { CONCENTRAZIONI, CONCENTRAZIONI_INFO, PUNTI_CORPO } from '../data/metadati';
import { BodyMap } from '../components/BodyMap';
import { SectionHeading } from '../components/ui';
import { FiligranaOro } from '../components/Ornamenti';
import { useI18n } from '../i18n';
import { useApp } from '../store/AppStore';
import { cn } from '../lib/utils';

/* ------------------------------------------------------------------ */
/* Dati e logica della guida                                           */
/* (i testi editoriali vivono in src/data/routine.ts → routine.*)      */
/* ------------------------------------------------------------------ */

/** Ordine canonico dei punti mostrati sulla mappa e nell'elenco. */
const PUNTI_ORDINE: PuntoCorpo[] = [
  'lati_collo',
  'polsi',
  'piega_gomito',
  'centro_petto',
  'nuca',
  'dietro_orecchie',
  'caviglie',
];

/** Icone dei capitoli, nello stesso ordine di routine.capitoli. */
const ICONE_CAPITOLI = [MapPin, AlertTriangle, ListChecks, SprayCan, CalendarDays, Shirt, Archive, FlaskConical] as const;

/** Icone dei supporti, nello stesso ordine di routine.punti.supporti. */
const ICONE_SUPPORTI = [Droplets, Shirt, Wind] as const;

/** Icone delle fasi, nello stesso ordine di routine.rituale.fasi. */
const ICONE_FASI = [Droplets, SprayCan, Timer] as const;

/** Icona e stile delle stagioni, nello stesso ordine di routine.tempistica.stagioniGuida. */
const STILE_STAGIONI = [
  { icona: Flower2, classi: 'from-sage/25 to-transparent', iconaClassi: 'bg-sage/15 text-sage' },
  { icona: Sun, classi: 'from-amber/25 to-transparent', iconaClassi: 'bg-amber/15 text-amber' },
  { icona: Leaf, classi: 'from-brass/25 to-transparent', iconaClassi: 'bg-brass/15 text-brass' },
  {
    icona: Snowflake,
    classi: 'from-[#6c8ea3]/25 to-transparent',
    iconaClassi: 'bg-[#6c8ea3]/15 text-[#6c8ea3] dark:text-[#9dbdd2]',
  },
] as const;

/** Icone delle regole di conservazione, nello stesso ordine di routine.conservazione.regole. */
const ICONE_CONSERVAZIONE = [Sun, Thermometer, Droplets, Archive, FlaskConical, Timer] as const;

/** Colori dei tre consigli sulla distanza, nello stesso ordine di routine.punti.distanze. */
const CLASSI_DISTANZE = [
  'border-wine/40 bg-wine/10 text-wine',
  'border-sage/50 bg-sage/10 text-sage',
  'border-line bg-raised/70 text-muted',
] as const;

/** Destinazione e icona delle schede finali, nello stesso ordine di routine.chiusura.schede. */
const SCHEDE_CHIUSURA = [
  { href: '#/calcolatore', icona: SprayCan },
  { href: '#/quiz', icona: Sparkles },
  { href: '#/catalogo', icona: BookOpen },
] as const;

/* ------------------------------------------------------------------ */
/* Matrici spruzzi                                                     */
/* ------------------------------------------------------------------ */

const BASE_SPRUZZI: Record<Concentrazione, number> = {
  'Eau Fraîche': 5,
  EDC: 4,
  EDT: 3,
  EDP: 2,
  Parfum: 2,
  Extrait: 1,
  Olio: 1,
  'Body Mist': 6,
};

const ADJ_CLIMA: Record<ClimaSpruzzi, number> = { caldo: -1, mite: 0, freddo: 1 };
const ADJ_CONTESTO: Record<ContestoSpruzzi, number> = { ufficio: -1, quotidiano: 0, sera: 1 };

function rangeSpruzzi(conc: Concentrazione, contesto: ContestoSpruzzi, clima: ClimaSpruzzi): string {
  const centro = Math.min(8, Math.max(1, BASE_SPRUZZI[conc] + ADJ_CLIMA[clima] + ADJ_CONTESTO[contesto]));
  const min = Math.max(1, centro - 1);
  return min === centro ? `${centro}` : `${min}–${centro}`;
}

/* ------------------------------------------------------------------ */
/* Componenti ausiliari                                                */
/* ------------------------------------------------------------------ */

function TabellaSpruzzi({
  titolo,
  testo,
  conc,
  extra,
  punti,
}: {
  titolo: string;
  testo: string;
  conc: Concentrazione;
  extra: string;
  punti: string;
}) {
  const { t, tl, routine } = useI18n();
  return (
    <article className="card flex flex-col p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-xl font-medium text-ink">{titolo}</h3>
        <span className="badge bg-brass/15 text-brass">{tl(CONCENTRAZIONI_INFO[conc].badge)}</span>
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">{testo}</p>
      <div className="mt-4 overflow-x-auto">
        <table className="editorial-table min-w-[300px]">
          <caption className="sr-only">{t('routine.captionSpruzzi', { titolo })}</caption>
          <thead>
            <tr>
              <th scope="col">{routine.spruzzi.colonnaContesto}</th>
              {CLIMI_SPRUZZI.map((c) => (
                <th key={c.value} scope="col" className="text-center">
                  {tl(c.label)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CONTESTI_SPRUZZI.map((co) => (
              <tr key={co.value}>
                <th scope="row" className="!text-[12.5px] !font-medium !normal-case !tracking-normal !text-ink">
                  {tl(co.label)}
                </th>
                {CLIMI_SPRUZZI.map((cl) => (
                  <td
                    key={cl.value}
                    className="!py-2.5 text-center align-middle font-display text-xl font-medium tabular-nums text-ink"
                  >
                    {rangeSpruzzi(conc, co.value, cl.value)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted">{extra}</p>
      <p className="mt-3 border-t border-line/70 pt-3 text-xs leading-relaxed text-ink/80">
        <strong className="font-semibold text-ink">{routine.spruzzi.etichettaDove}</strong> {punti}
      </p>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Pagina                                                              */
/* ------------------------------------------------------------------ */

export function Routine() {
  const { t, tl, routine } = useI18n();
  const { catalogo } = useApp();
  const {
    hero,
    indice,
    capitoli,
    punti,
    errori,
    rituale,
    spruzzi,
    tempistica,
    abbinamenti,
    conservazione,
    concentrazioni,
    glossario,
    chiusura,
  } = routine;

  const [attivo, setAttivo] = useState<string>(capitoli[0].id);
  const [puntoSelezionato, setPuntoSelezionato] = useState<PuntoCorpo>('lati_collo');

  useEffect(() => {
    document.title = t('routine.titoloPagina');
  }, [t]);

  useEffect(() => {
    const sezioni = capitoli
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!sezioni.length || typeof IntersectionObserver === 'undefined') return;
    const osservatore = new IntersectionObserver(
      (voci) => {
        const visibili = voci
          .filter((v) => v.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visibili[0]) setAttivo(visibili[0].target.id);
      },
      { rootMargin: '-110px 0px -62% 0px', threshold: 0 },
    );
    sezioni.forEach((s) => osservatore.observe(s));
    return () => osservatore.disconnect();
  }, [capitoli]);

  const vaiA = (id: string) => {
    setAttivo(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const infoPunto = PUNTI_CORPO[puntoSelezionato];

  /** Profumi reali del catalogo che consigliano il punto selezionato. */
  const esempiPunto = useMemo(
    () =>
      catalogo
        .filter((f) => f.guida_uso.punti_consigliati.includes(puntoSelezionato))
        .sort((a, b) => (b.popolarita ?? 0) - (a.popolarita ?? 0))
        .slice(0, 4),
    [catalogo, puntoSelezionato],
  );

  return (
    <div className="pb-16">
      {/* HERO */}
      <section className="wrap pt-8 md:pt-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] lg:items-end">
          <div className="max-w-3xl animate-fade-up">
            <p className="eyebrow">{hero.eyebrow}</p>
            <h1 className="mt-3 font-display text-[2.6rem] font-medium leading-[1.03] tracking-tight text-ink sm:text-5xl">
              {hero.titoloPrima}
              <em className="italic text-gilded">{hero.titoloEnfasi}</em>
              {hero.titoloDopo}
            </h1>
            <FiligranaOro className="mt-4" />
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">{hero.lead}</p>
          </div>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
            {hero.statistiche.map((s) => (
              <div key={s.etichetta} className="rounded-2xl border border-brass/25 bg-surface/80 px-4 py-3.5">
                <dt className="order-2 mt-0.5 text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
                  {s.etichetta}
                </dt>
                <dd className="order-1 font-display text-3xl font-medium leading-none text-ink">{s.valore}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* INDICE MOBILE */}
      <nav
        aria-label={t('routine.indiceGuida')}
        className="sticky top-16 z-30 mt-7 border-y border-line/70 bg-paper/90 py-2.5 backdrop-blur-xl lg:hidden"
      >
        <div className="wrap">
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {capitoli.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onClick={() => vaiA(c.id)}
                aria-current={attivo === c.id ? 'true' : undefined}
                className={cn('chip shrink-0 whitespace-nowrap', attivo === c.id ? 'chip-active' : 'chip-button')}
              >
                <span className="tabular-nums opacity-60">{i + 1}.</span>
                {c.breve}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <div className="wrap mt-8 grid grid-cols-1 gap-10 lg:mt-12 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-12">
        {/* INDICE DESKTOP */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <p className="eyebrow mb-3">{indice.titolo}</p>
            <ol className="space-y-1">
              {capitoli.map((c, i) => {
                const Icona = ICONE_CAPITOLI[i];
                const attivoOra = attivo === c.id;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => vaiA(c.id)}
                      aria-current={attivoOra ? 'true' : undefined}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-start text-sm transition-all duration-200',
                        attivoOra ? 'bg-ink text-paper shadow-soft' : 'text-muted hover:bg-ink/5 hover:text-ink',
                      )}
                    >
                      <Icona className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="flex-1 font-medium leading-snug">{c.breve}</span>
                      <span
                        className={cn(
                          'text-[11px] font-semibold tabular-nums',
                          attivoOra ? 'text-paper/60' : 'text-muted/70',
                        )}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="mt-6 rounded-3xl border border-line bg-surface p-4">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                <SprayCan className="h-3.5 w-3.5 text-brass" aria-hidden="true" /> {indice.strumentoRapido.etichetta}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{indice.strumentoRapido.testo}</p>
              <a href="#/calcolatore" className="btn-primary mt-3 w-full !py-2 !text-[13px]">
                {indice.strumentoRapido.cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </aside>

        {/* CAPITOLI */}
        <div className="min-w-0 space-y-16 md:space-y-20">
          {/* 1 · DOVE METTERLO */}
          <section id="dove-metterlo" aria-labelledby="titolo-dove-metterlo" className="scroll-mt-32 lg:scroll-mt-24">
            <SectionHeading
              id="titolo-dove-metterlo"
              eyebrow={t('routine.occhielloCapitolo', { n: 1, argomento: capitoli[0].argomento })}
              titolo={capitoli[0].titolo}
              sottotitolo={capitoli[0].sottotitolo}
            />
            <div className="prose-editorial max-w-3xl space-y-3">
              <p>
                {punti.intro.prima}
                <strong>{punti.intro.enfasi}</strong>
                {punti.intro.dopo}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {punti.distanze.map((d, i) => (
                <div key={d.fascia} className={cn('rounded-2xl border p-4', CLASSI_DISTANZE[i])}>
                  <p className="font-display text-2xl font-medium leading-none">{d.fascia}</p>
                  <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]">{d.esito}</p>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink/80">{d.testo}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,290px)_minmax(0,1fr)]">
              <div className="card p-5">
                <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                  {punti.mappa.selezionaPunto}
                </p>
                <BodyMap
                  className="mx-auto max-w-[215px]"
                  punti={PUNTI_ORDINE}
                  selezionato={puntoSelezionato}
                  onSeleziona={setPuntoSelezionato}
                  descrizione={punti.mappa.descrizione}
                />
              </div>
              <div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label={t('routine.elencoPunti')}>
                  {PUNTI_ORDINE.map((p) => {
                    const info = PUNTI_CORPO[p];
                    const attivoOra = p === puntoSelezionato;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPuntoSelezionato(p)}
                        aria-pressed={attivoOra}
                        className={cn(
                          'flex items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-start text-sm transition-all duration-200',
                          attivoOra
                            ? 'border-ink bg-ink text-paper shadow-soft'
                            : 'border-line bg-raised/60 text-ink hover:border-ink/30 hover:bg-ink/5',
                        )}
                      >
                        <span className="font-medium">{tl(info.label)}</span>
                        <span
                          className={cn(
                            'text-[10.5px] font-semibold uppercase tracking-[0.1em]',
                            attivoOra ? 'text-paper/65' : 'text-muted',
                          )}
                        >
                          {tl(info.zona)}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="card-raised mt-4 p-5" aria-live="polite">
                  <p className="eyebrow">{tl(infoPunto.zona)}</p>
                  <h3 className="mt-1.5 font-display text-2xl font-medium text-ink">{tl(infoPunto.label)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{tl(infoPunto.descrizione)}</p>
                  {esempiPunto.length ? (
                    <>
                      <p className="mt-4 border-t border-line/70 pt-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brass">
                        {punti.mappa.catalogoTitolo}
                      </p>
                      <ul className="mt-2.5 flex flex-wrap gap-2">
                        {esempiPunto.map((f) => (
                          <li key={f.id}>
                            <a href={`#/profumo/${encodeURIComponent(f.id)}`} className="chip-button !py-1.5">
                              <span className="text-muted">{f.brand}</span>
                              <span className="font-medium text-ink">{f.nome}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : null}
                </div>
              </div>
            </div>

            <h3 className="mt-10 font-display text-2xl font-medium text-ink">{punti.titoloSupporti}</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {punti.supporti.map((s, i) => {
                const Icona = ICONE_SUPPORTI[i];
                return (
                  <article key={s.titolo} className="card flex flex-col p-5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brass/10 text-brass">
                        <Icona className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <h4 className="font-display text-xl font-medium text-ink">{s.titolo}</h4>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{s.intro}</p>
                    <ul className="mt-4 space-y-2.5">
                      {s.punti.map((pt) => (
                        <li key={pt} className="flex gap-2.5 text-[13px] leading-relaxed text-ink/85">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 rounded-2xl bg-raised/80 px-3.5 py-2.5 text-xs leading-relaxed text-muted">
                      {s.nota}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 2 · DOVE NON METTERLO */}
          <section id="dove-non-metterlo" aria-labelledby="titolo-dove-non" className="scroll-mt-32 lg:scroll-mt-24">
            <SectionHeading
              id="titolo-dove-non"
              eyebrow={t('routine.occhielloCapitolo', { n: 2, argomento: capitoli[1].argomento })}
              titolo={capitoli[1].titolo}
              sottotitolo={capitoli[1].sottotitolo}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {errori.elenco.map((e, i) => (
                <article key={e.titolo} className="card flex flex-col p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-wine/10 text-wine">
                      <X className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                        {t('routine.errore', { n: String(i + 1).padStart(2, '0') })}
                      </p>
                      <h3 className="mt-0.5 font-display text-xl font-medium leading-snug text-ink">{e.titolo}</h3>
                    </div>
                  </div>
                  <dl className="mt-4 space-y-2.5 text-[13px] leading-relaxed">
                    <div>
                      <dt className="inline font-semibold text-wine">{errori.etichettaPerche} </dt>
                      <dd className="inline text-muted">{e.perche}</dd>
                    </div>
                    <div className="rounded-2xl bg-sage/10 px-3.5 py-2.5">
                      <dt className="inline font-semibold text-sage">{errori.etichettaInvece} </dt>
                      <dd className="inline text-ink/85">{e.invece}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </section>

          {/* 3 · ROUTINE */}
          <section id="routine" aria-labelledby="titolo-routine" className="scroll-mt-32 lg:scroll-mt-24">
            <SectionHeading
              id="titolo-routine"
              eyebrow={t('routine.occhielloCapitolo', { n: 3, argomento: capitoli[2].argomento })}
              titolo={capitoli[2].titolo}
              sottotitolo={capitoli[2].sottotitolo}
            />
            <ol className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {rituale.fasi.map((f, i) => {
                const Icona = ICONE_FASI[i];
                return (
                  <li key={f.fase} className="card flex flex-col p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brass/10 text-brass">
                        <Icona className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-display text-4xl font-medium leading-none text-brass/70">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <p className="eyebrow mt-4">
                      {f.fase} · {f.tempo}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-medium text-ink">{f.sottotitolo}</h3>
                    <ol className="mt-4 flex-1 space-y-3">
                      {f.passi.map((passo, j) => (
                        <li key={passo} className="flex gap-3 text-[13.5px] leading-relaxed text-ink/85">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink text-[10.5px] font-semibold text-paper">
                            {j + 1}
                          </span>
                          <span>{passo}</span>
                        </li>
                      ))}
                    </ol>
                    <p className="mt-5 rounded-2xl border border-brass/25 bg-brass/10 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-ink">
                      {f.sintesi}
                    </p>
                  </li>
                );
              })}
            </ol>
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-raised/60 px-4 py-3 text-[13px] text-muted">
              <Sparkles className="h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
              <span>
                <strong className="font-medium text-ink">{rituale.regolaOro.etichetta}</strong>{' '}
                {rituale.regolaOro.testo}
              </span>
            </div>
          </section>

          {/* 4 · QUANTI SPRUZZI */}
          <section id="quanti-spruzzi" aria-labelledby="titolo-spruzzi" className="scroll-mt-32 lg:scroll-mt-24">
            <SectionHeading
              id="titolo-spruzzi"
              eyebrow={t('routine.occhielloCapitolo', { n: 4, argomento: capitoli[3].argomento })}
              titolo={capitoli[3].titolo}
              sottotitolo={capitoli[3].sottotitolo}
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {spruzzi.classi.map((c) => (
                <TabellaSpruzzi key={c.id} titolo={c.titolo} testo={c.testo} conc={c.conc} extra={c.extra} punti={c.punti} />
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-line bg-raised/60 px-4 py-3 text-[13px] leading-relaxed text-muted">
              <strong className="font-medium text-ink">{spruzzi.comeLeggere.etichetta}</strong>{' '}
              {spruzzi.comeLeggere.testo}
            </div>
            <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-3xl bg-ink p-6 text-paper sm:flex-row sm:items-center sm:p-7">
              <div className="max-w-xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-paper/55">
                  {spruzzi.strumento.eyebrow}
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-medium">{spruzzi.strumento.titolo}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-paper/70">{spruzzi.strumento.testo}</p>
              </div>
              <a href="#/calcolatore" className="btn-brass shrink-0">
                {spruzzi.strumento.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </section>

          {/* 5 · QUANDO METTERLO */}
          <section id="quando-metterlo" aria-labelledby="titolo-quando" className="scroll-mt-32 lg:scroll-mt-24">
            <SectionHeading
              id="titolo-quando"
              eyebrow={t('routine.occhielloCapitolo', { n: 5, argomento: capitoli[4].argomento })}
              titolo={capitoli[4].titolo}
              sottotitolo={capitoli[4].sottotitolo}
            />
            <h3 className="font-display text-2xl font-medium text-ink">{tempistica.titoloStagioni}</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {tempistica.stagioniGuida.map((s, i) => {
                const { icona: Icona, classi, iconaClassi } = STILE_STAGIONI[i];
                return (
                  <article key={s.label} className={cn('card bg-gradient-to-br p-5', classi)}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="eyebrow">{s.mesi}</p>
                        <h4 className="mt-1 font-display text-2xl font-medium text-ink">{s.label}</h4>
                      </div>
                      <span
                        className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', iconaClassi)}
                      >
                        <Icona className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                    </div>
                    <dl className="mt-4 space-y-2.5 text-[13px] leading-relaxed">
                      <div className="flex gap-2">
                        <dt className="w-[92px] shrink-0 font-semibold text-ink/70">
                          {tempistica.etichetteStagioni.temperatura}
                        </dt>
                        <dd className="text-muted">{s.temperatura}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="w-[92px] shrink-0 font-semibold text-ink/70">
                          {tempistica.etichetteStagioni.note}
                        </dt>
                        <dd className="text-muted">{s.note}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="w-[92px] shrink-0 font-semibold text-ink/70">
                          {tempistica.etichetteStagioni.dose}
                        </dt>
                        <dd className="text-ink/85">{s.dose}</dd>
                      </div>
                    </dl>
                    <p className="mt-4 border-t border-ink/10 pt-3 text-[13px] leading-relaxed text-ink/80">
                      {s.consiglio}
                    </p>
                  </article>
                );
              })}
            </div>

            <h3 className="mt-10 flex items-center gap-2 font-display text-2xl font-medium text-ink">
              <Moon className="h-5 w-5 text-brass" aria-hidden="true" /> {tempistica.titoloMatrice}
            </h3>
            <div className="card mt-4 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="editorial-table min-w-[640px]">
                  <caption className="sr-only">{t('routine.captionMatrice')}</caption>
                  <thead>
                    <tr>
                      <th scope="col" className="w-[150px]">
                        {tempistica.colonneMatrice.contesto}
                      </th>
                      <th scope="col">
                        <span className="inline-flex items-center gap-1.5">
                          <Sun className="h-3.5 w-3.5 text-amber" aria-hidden="true" /> {tempistica.colonneMatrice.giorno}
                        </span>
                      </th>
                      <th scope="col">
                        <span className="inline-flex items-center gap-1.5">
                          <Moon className="h-3.5 w-3.5 text-brass" aria-hidden="true" /> {tempistica.colonneMatrice.sera}
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {tempistica.matriceMomento.map((r) => (
                      <tr key={r.contesto}>
                        <th scope="row" className="!text-[13px] !font-semibold !normal-case !tracking-normal !text-ink">
                          {tl(r.contesto)}
                        </th>
                        <td className="text-muted">{r.giorno}</td>
                        <td className="text-muted">{r.sera}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              {tempistica.regolaPratica.etichetta} {tempistica.regolaPratica.testo}
            </p>
          </section>

          {/* 6 · ABBINAMENTI */}
          <section id="abbinamenti" aria-labelledby="titolo-abbinamenti" className="scroll-mt-32 lg:scroll-mt-24">
            <SectionHeading
              id="titolo-abbinamenti"
              eyebrow={t('routine.occhielloCapitolo', { n: 6, argomento: capitoli[5].argomento })}
              titolo={capitoli[5].titolo}
              sottotitolo={capitoli[5].sottotitolo}
            />
            <h3 className="font-display text-2xl font-medium text-ink">{abbinamenti.titoloTessuti}</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {abbinamenti.tessuti.map((tessuto) => (
                <article key={tessuto.tessuto} className="card p-5">
                  <h4 className="font-display text-xl font-medium text-ink">{tessuto.tessuto}</h4>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">{tessuto.testo}</p>
                </article>
              ))}
            </div>

            <h3 className="mt-10 flex items-center gap-2 font-display text-2xl font-medium text-ink">
              <Shirt className="h-5 w-5 text-brass" aria-hidden="true" /> {abbinamenti.titoloLayering}
            </h3>
            <ol className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {abbinamenti.regoleLayering.map((regola, i) => (
                <li
                  key={regola}
                  className="flex gap-3 rounded-2xl border border-line bg-surface p-4 text-[13.5px] leading-relaxed text-ink/85"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brass/15 font-display text-sm font-semibold text-brass">
                    {i + 1}
                  </span>
                  <span>{regola}</span>
                </li>
              ))}
            </ol>

            <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="card p-5">
                <h3 className="flex items-center gap-2 font-display text-xl font-medium text-ink">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sage/15 text-sage">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {abbinamenti.comboSi.titolo}
                </h3>
                <ul className="mt-4 space-y-3">
                  {abbinamenti.comboSi.elementi.map((c) => (
                    <li key={c.a + c.b} className="rounded-2xl border border-sage/25 bg-sage/5 px-4 py-3">
                      <p className="text-sm font-semibold text-ink">
                        {c.a} <span className="font-normal text-sage">+</span> {c.b}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed text-muted">{c.perche}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card p-5">
                <h3 className="flex items-center gap-2 font-display text-xl font-medium text-ink">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-wine/10 text-wine">
                    <X className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {abbinamenti.comboNo.titolo}
                </h3>
                <ul className="mt-4 space-y-3">
                  {abbinamenti.comboNo.elementi.map((c) => (
                    <li key={c.a + c.b} className="rounded-2xl border border-wine/25 bg-wine/5 px-4 py-3">
                      <p className="text-sm font-semibold text-ink">
                        {c.a} <span className="font-normal text-wine">+</span> {c.b}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed text-muted">{c.perche}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* 7 · CONSERVAZIONE */}
          <section id="conservazione" aria-labelledby="titolo-conservazione" className="scroll-mt-32 lg:scroll-mt-24">
            <SectionHeading
              id="titolo-conservazione"
              eyebrow={t('routine.occhielloCapitolo', { n: 7, argomento: capitoli[6].argomento })}
              titolo={capitoli[6].titolo}
              sottotitolo={capitoli[6].sottotitolo}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {conservazione.regole.map((r, i) => {
                const Icona = ICONE_CONSERVAZIONE[i];
                return (
                  <article key={r.titolo} className="card p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-brass/10 text-brass">
                        <Icona className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <span className="font-display text-2xl font-medium leading-none text-brass/70">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="mt-3.5 font-display text-xl font-medium leading-snug text-ink">{r.titolo}</h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-muted">{r.testo}</p>
                  </article>
                );
              })}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
              <div className="card overflow-hidden">
                <div className="border-b border-line px-5 py-4">
                  <h3 className="font-display text-xl font-medium text-ink">{conservazione.pao.titolo}</h3>
                  <p className="mt-1 text-xs text-muted">{conservazione.pao.sottotitolo}</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="editorial-table min-w-[460px]">
                    <thead>
                      <tr>
                        <th scope="col">{conservazione.pao.colonne.tipo}</th>
                        <th scope="col">{conservazione.pao.colonne.durata}</th>
                        <th scope="col">{conservazione.pao.colonne.note}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {conservazione.pao.righe.map((p) => (
                        <tr key={p.tipo}>
                          <th scope="row" className="!text-[13px] !font-medium !normal-case !tracking-normal !text-ink">
                            {p.tipo}
                          </th>
                          <td className="whitespace-nowrap font-semibold text-ink">{p.durata}</td>
                          <td className="text-muted">{p.nota}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="rounded-3xl border border-wine/30 bg-wine/5 p-5 sm:p-6">
                <h3 className="flex items-center gap-2 font-display text-xl font-medium text-ink">
                  <AlertTriangle className="h-5 w-5 text-wine" aria-hidden="true" /> {conservazione.segnali.titolo}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {conservazione.segnali.elementi.map((s) => (
                    <li key={s} className="flex gap-2.5 text-[13.5px] leading-relaxed text-ink/85">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-wine" aria-hidden="true" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 rounded-2xl bg-raised/70 px-3.5 py-3 text-xs leading-relaxed text-muted">
                  {conservazione.segnali.nota}
                </p>
              </div>
            </div>
          </section>

          {/* 8 · CONCENTRAZIONI E GLOSSARIO */}
          <section id="concentrazioni" aria-labelledby="titolo-concentrazioni" className="scroll-mt-32 lg:scroll-mt-24">
            <SectionHeading
              id="titolo-concentrazioni"
              eyebrow={t('routine.occhielloCapitolo', { n: 8, argomento: capitoli[7].argomento })}
              titolo={capitoli[7].titolo}
              sottotitolo={capitoli[7].sottotitolo}
            />
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="editorial-table min-w-[760px]">
                  <caption className="sr-only">{t('routine.captionConcentrazioni')}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{concentrazioni.colonne.concentrazione}</th>
                      <th scope="col">{concentrazioni.colonne.oli}</th>
                      <th scope="col">{concentrazioni.colonne.durata}</th>
                      <th scope="col">{concentrazioni.colonne.scia}</th>
                      <th scope="col">{concentrazioni.colonne.caratteristiche}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CONCENTRAZIONI.map((c) => {
                      const info = CONCENTRAZIONI_INFO[c];
                      return (
                        <tr key={c}>
                          <th
                            scope="row"
                            className="!text-[13.5px] !font-semibold !normal-case !tracking-normal !text-ink"
                          >
                            {tl(info.nome)}
                          </th>
                          <td className="whitespace-nowrap tabular-nums text-ink/85">{tl(info.oli)}</td>
                          <td className="whitespace-nowrap tabular-nums text-ink/85">{tl(info.durata)}</td>
                          <td className="whitespace-nowrap text-ink/85">{tl(info.scia)}</td>
                          <td className="text-muted">{tl(info.nota)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">{concentrazioni.nota}</p>

            <h3 className="mt-10 flex items-center gap-2 font-display text-2xl font-medium text-ink">
              <BookOpen className="h-5 w-5 text-brass" aria-hidden="true" /> {glossario.titolo}
            </h3>
            <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {glossario.voci.map((g) => (
                <div key={g.termine} className="rounded-2xl border border-line bg-surface p-4">
                  <dt className="font-display text-lg font-medium text-ink">{g.termine}</dt>
                  <dd className="mt-1.5 text-[13px] leading-relaxed text-muted">{g.definizione}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* CHIUSURA */}
          <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8" aria-label={t('routine.approfondisci')}>
            <p className="eyebrow">{chiusura.eyebrow}</p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink">{chiusura.titolo}</h2>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {chiusura.schede.map((scheda, i) => {
                const { href, icona: Icona } = SCHEDE_CHIUSURA[i];
                return (
                  <a
                    key={href}
                    href={href}
                    className="group rounded-2xl border border-line bg-raised/70 p-4 transition-all hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-soft"
                  >
                    <Icona className="h-5 w-5 text-brass" aria-hidden="true" />
                    <p className="mt-3 font-display text-lg font-medium text-ink">{scheda.titolo}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{scheda.testo}</p>
                  </a>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
