import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type {
  FasciaPrezzo,
  Fragrance,
  Occasione,
  StagioneFiltro,
} from '../types/fragrance';
import { useApp } from '../store/AppStore';
import {
  adattoStagione,
  noteTutte,
} from '../lib/fragrance';
import {
  FASCE,
  OCCASIONI,
  QUIZ_GRUPPI_NOTE,
  STAGIONI_FILTRO,
} from '../data/metadati';
import { cn, normalizza } from '../lib/utils';
import { useI18n } from '../i18n';
import { FragranceCard } from '../components/FragranceCard';
import { EmptyState, SectionHeading } from '../components/ui';
import { FiligranaOro } from '../components/Ornamenti';

interface Risposte {
  budget: FasciaPrezzo | 'indifferente';
  stagioni: StagioneFiltro[];
  occasioni: Occasione[];
  intensita: string;
  noteAmate: string[];
  noteEvitate: string[];
}

const RISPOSTE_INIZIALI: Risposte = {
  budget: 'indifferente',
  stagioni: [],
  occasioni: [],
  intensita: 'equilibrato',
  noteAmate: [],
  noteEvitate: [],
};

const INTENSITA = [
  { id: 'leggero', scia: 2.2, longevita: 2.6 },
  { id: 'equilibrato', scia: 3.2, longevita: 3.5 },
  { id: 'deciso', scia: 3.9, longevita: 4.2 },
  { id: 'intenso', scia: 4.5, longevita: 4.6 },
] as const;

const TITOLI_PASSI = [
  'quiz.passi.budget',
  'quiz.passi.stagioni',
  'quiz.passi.contesti',
  'quiz.passi.intensita',
  'quiz.passi.noteAmate',
  'quiz.passi.noteEvitate',
];
const VANTAGGI_HERO = ['quiz.hero.chipPassi', 'quiz.hero.chipAffinita', 'quiz.hero.chipRegistrazione'];
const TOTALE_PASSI = 6;
const PER_PAGINA = 9;

function gruppoMatch(f: Fragrance, gruppo: (typeof QUIZ_GRUPPI_NOTE)[number]): boolean {
  const testo = normalizza(
    [
      ...noteTutte(f),
      ...f.accordi_principali.map((a) => a.nome),
      f.famiglia_principale,
      f.sottofamiglia,
    ].join(' '),
  );
  return gruppo.keywords.some((k) => testo.includes(k));
}

interface RisultatoQuiz {
  fragranza: Fragrance;
  affinita: number;
  gruppiTrovati: string[];
}

function calcolaRisultati(catalogo: Fragrance[], risposte: Risposte): RisultatoQuiz[] {
  const gruppiAmarti = QUIZ_GRUPPI_NOTE.filter((g) => risposte.noteAmate.includes(g.id));
  const gruppiEvitare = QUIZ_GRUPPI_NOTE.filter((g) => risposte.noteEvitate.includes(g.id));
  const intensita = INTENSITA.find((i) => i.id === risposte.intensita) ?? INTENSITA[1];

  let candidati = catalogo.filter((f) => !gruppiEvitare.some((g) => gruppoMatch(f, g)));
  if (!candidati.length) candidati = [...catalogo];

  const tutti = candidati.map((f) => {
    let punti = 0;
    let massimo = 0;

    if (risposte.budget !== 'indifferente') {
      massimo += 22;
      if (f.fascia_prezzo === risposte.budget) punti += 22;
    }

    if (risposte.stagioni.length) {
      massimo += 20;
      const match = risposte.stagioni.filter((s) => adattoStagione(f, s)).length;
      punti += 20 * (match / risposte.stagioni.length);
    }

    if (risposte.occasioni.length) {
      massimo += 20;
      const match = risposte.occasioni.filter((o) => f.occasioni.includes(o)).length;
      punti += 20 * (match / risposte.occasioni.length);
    }

    massimo += 16;
    const vicinScia = 1 - Math.min(1, Math.abs(f.metriche.punteggio_scia - intensita.scia) / 2.5);
    const vicinLong = 1 - Math.min(1, Math.abs(f.metriche.punteggio_longevita - intensita.longevita) / 2.5);
    punti += 16 * (0.6 * vicinScia + 0.4 * vicinLong);

    if (gruppiAmarti.length) {
      massimo += 24;
      const match = gruppiAmarti.filter((g) => gruppoMatch(f, g)).length;
      punti += 24 * (match / gruppiAmarti.length);
    }

    massimo += 8;
    punti += 8 * (f.metriche.valutazione_media / 5);

    const affinita = massimo > 0 ? Math.round((Math.min(1, punti / massimo) * 100)) : 0;
    return {
      fragranza: f,
      affinita,
      gruppiTrovati: gruppiAmarti.filter((g) => gruppoMatch(f, g)).map((g) => g.label),
    };
  });

  tutti.sort(
    (a, b) =>
      b.affinita - a.affinita ||
      (b.fragranza.popolarita ?? 0) - (a.fragranza.popolarita ?? 0),
  );
  const sopraSoglia = tutti.filter((r) => r.affinita >= 55);
  return (sopraSoglia.length >= 4 ? sopraSoglia : tutti).slice(0, 30);
}

function OpzioneCard({
  attivo,
  onClick,
  titolo,
  sottotitolo,
  multi = false,
}: {
  attivo: boolean;
  onClick: () => void;
  titolo: string;
  sottotitolo?: string;
  multi?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={attivo}
      onClick={onClick}
      className={cn(
        'flex w-full items-start gap-3 rounded-2xl border p-4 text-start transition-all duration-150',
        attivo
          ? 'border-brass bg-brass/10 shadow-soft'
          : 'border-line bg-raised/60 hover:border-ink/25 hover:bg-ink/5',
      )}
    >
      <span
        className={cn(
          'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border transition-colors',
          multi ? 'rounded-md' : 'rounded-full',
          attivo ? 'border-brass bg-brass text-white dark:text-[#1c1813]' : 'border-line bg-raised',
        )}
        aria-hidden="true"
      >
        {attivo ? <Check className="h-3.5 w-3.5" /> : null}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-ink">{titolo}</span>
        {sottotitolo ? <span className="mt-0.5 block text-xs leading-relaxed text-muted">{sottotitolo}</span> : null}
      </span>
    </button>
  );
}

export function Quiz() {
  const { catalogo } = useApp();
  const { t, tl } = useI18n();
  const [passo, setPasso] = useState(0);
  const [risposte, setRisposte] = useState<Risposte>(RISPOSTE_INIZIALI);
  const [mostraRisultati, setMostraRisultati] = useState(false);
  const [visibili, setVisibili] = useState(PER_PAGINA);

  useEffect(() => {
    document.title = t('quiz.documentTitle');
  }, [t]);

  const risultati = useMemo(
    () => (mostraRisultati ? calcolaRisultati(catalogo, risposte) : []),
    [mostraRisultati, catalogo, risposte],
  );

  const vaiAlPasso = (n: number) => {
    setPasso(Math.max(0, Math.min(TOTALE_PASSI - 1, n)));
    requestAnimationFrame(() => {
      document.getElementById('quiz-area')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const avanti = () => {
    if (passo === TOTALE_PASSI - 1) {
      setVisibili(PER_PAGINA);
      setMostraRisultati(true);
      requestAnimationFrame(() => {
        document.getElementById('quiz-area')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      vaiAlPasso(passo + 1);
    }
  };

  const indietro = () => {
    if (mostraRisultati) {
      setMostraRisultati(false);
      return;
    }
    vaiAlPasso(passo - 1);
  };

  const salta = () => {
    setRisposte((p) => {
      if (passo === 1) return { ...p, stagioni: [] };
      if (passo === 2) return { ...p, occasioni: [] };
      if (passo === 5) return { ...p, noteEvitate: [] };
      return p;
    });
    avanti();
  };

  const ricomincia = () => {
    setRisposte(RISPOSTE_INIZIALI);
    setPasso(0);
    setMostraRisultati(false);
    setVisibili(PER_PAGINA);
    requestAnimationFrame(() => {
      document.getElementById('quiz-area')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const toggleStagione = (s: StagioneFiltro) =>
    setRisposte((p) => ({
      ...p,
      stagioni: p.stagioni.includes(s) ? p.stagioni.filter((x) => x !== s) : [...p.stagioni, s],
    }));

  const toggleOccasione = (o: Occasione) =>
    setRisposte((p) => ({
      ...p,
      occasioni: p.occasioni.includes(o) ? p.occasioni.filter((x) => x !== o) : [...p.occasioni, o],
    }));

  const toggleNotaAmata = (id: string) =>
    setRisposte((p) => {
      const gia = p.noteAmate.includes(id);
      return {
        ...p,
        noteAmate: gia ? p.noteAmate.filter((x) => x !== id) : [...p.noteAmate, id],
        noteEvitate: gia ? p.noteEvitate : p.noteEvitate.filter((x) => x !== id),
      };
    });

  const toggleNotaEvitata = (id: string) =>
    setRisposte((p) => ({
      ...p,
      noteEvitate: p.noteEvitate.includes(id) ? p.noteEvitate.filter((x) => x !== id) : [...p.noteEvitate, id],
    }));

  const etichettaBudget =
    risposte.budget === 'indifferente'
      ? t('quiz.riepilogo.budgetIllimitato')
      : tl(FASCE.find((f) => f.value === risposte.budget)?.label ?? risposte.budget);
  const intensitaScelta = INTENSITA.find((i) => i.id === risposte.intensita) ?? INTENSITA[1];
  const etichettaIntensita = t(`quiz.intensita.${intensitaScelta.id}.label`);
  const gruppiAmarti = QUIZ_GRUPPI_NOTE.filter((g) => risposte.noteAmate.includes(g.id));
  const gruppiEvitare = QUIZ_GRUPPI_NOTE.filter((g) => risposte.noteEvitate.includes(g.id));
  const notaEvitabile = QUIZ_GRUPPI_NOTE.filter((g) => !risposte.noteAmate.includes(g.id));
  const risultatiVisibili = risultati.slice(0, visibili);
  const passiOpcionali = passo === 1 || passo === 2 || passo === 5;

  return (
    <div className="pb-16">
      {/* HERO */}
      <section className="wrap pt-8 md:pt-12">
        <div className="max-w-3xl animate-fade-up">
          <p className="eyebrow">{t('quiz.hero.eyebrow')}</p>
          <h1 className="mt-3 font-display text-[2.6rem] font-medium leading-[1.03] tracking-tight text-ink sm:text-5xl">
            {t('quiz.hero.titoloPrima')}
            <em className="italic text-gilded">{t('quiz.hero.titoloEvidenza')}</em>
            {t('quiz.hero.titoloDopo')}
          </h1>
          <FiligranaOro className="mt-4" />
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
            {t('quiz.hero.lead')}
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs text-muted">
            {VANTAGGI_HERO.map((chiave) => (
              <span key={chiave} className="chip !bg-surface">
                <Sparkles className="h-3 w-3 text-brass" aria-hidden="true" />
                {t(chiave)}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* AREA QUIZ */}
      <section id="quiz-area" className="wrap mt-8 scroll-mt-24" aria-label={t('quiz.areaAria')}>
        {!mostraRisultati ? (
          <div className="card-raised mx-auto max-w-3xl p-5 sm:p-8">
            {/* Progresso */}
            <div className="flex items-center justify-between gap-3 text-xs">
              <p className="font-semibold uppercase tracking-[0.14em] text-muted">
                {t('quiz.progresso.passo', { corrente: passo + 1, totale: TOTALE_PASSI })}{' '}
                <span className="mx-1.5 text-line">·</span>{' '}
                <span className="text-brass">{t(TITOLI_PASSI[passo])}</span>
              </p>
              <p className="tabular-nums text-muted">{Math.round(((passo + 1) / TOTALE_PASSI) * 100)}%</p>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
              <div
                className="h-full rounded-full bg-brass transition-all duration-500"
                style={{ width: `${((passo + 1) / TOTALE_PASSI) * 100}%` }}
              />
            </div>

            <div className="mt-6" aria-live="polite">
              {passo === 0 ? (
                <>
                  <h2 className="font-display text-3xl font-medium leading-tight text-ink">{t('quiz.budget.titolo')}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t('quiz.budget.lead')}</p>
                  <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <OpzioneCard
                      attivo={risposte.budget === 'indifferente'}
                      onClick={() => setRisposte((p) => ({ ...p, budget: 'indifferente' }))}
                      titolo={t('quiz.budget.nessunLimite')}
                      sottotitolo={t('quiz.budget.nessunLimiteHint')}
                    />
                    {FASCE.map((f) => (
                      <OpzioneCard
                        key={f.value}
                        attivo={risposte.budget === f.value}
                        onClick={() => setRisposte((p) => ({ ...p, budget: f.value }))}
                        titolo={tl(f.label)}
                        sottotitolo={tl(f.hint)}
                      />
                    ))}
                  </div>
                </>
              ) : null}

              {passo === 1 ? (
                <>
                  <h2 className="font-display text-3xl font-medium leading-tight text-ink">{t('quiz.stagioni.titolo')}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t('quiz.stagioni.lead')}</p>
                  <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {STAGIONI_FILTRO.map((s) => (
                      <OpzioneCard
                        key={s.value}
                        multi
                        attivo={risposte.stagioni.includes(s.value)}
                        onClick={() => toggleStagione(s.value)}
                        titolo={tl(s.label)}
                        sottotitolo={tl(s.hint)}
                      />
                    ))}
                  </div>
                </>
              ) : null}

              {passo === 2 ? (
                <>
                  <h2 className="font-display text-3xl font-medium leading-tight text-ink">{t('quiz.contesti.titolo')}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t('quiz.contesti.lead')}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {OCCASIONI.map((o) => {
                      const attivo = risposte.occasioni.includes(o);
                      return (
                        <button
                          key={o}
                          type="button"
                          aria-pressed={attivo}
                          onClick={() => toggleOccasione(o)}
                          className={cn('chip-button !px-4 !py-2.5 !text-sm', attivo && 'chip-active')}
                        >
                          {attivo ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                          {tl(o)}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-4 text-xs text-muted">{t('quiz.contesti.suggerimento')}</p>
                </>
              ) : null}

              {passo === 3 ? (
                <>
                  <h2 className="font-display text-3xl font-medium leading-tight text-ink">{t('quiz.intensita.titolo')}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t('quiz.intensita.lead')}</p>
                  <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {INTENSITA.map((i) => (
                      <OpzioneCard
                        key={i.id}
                        attivo={risposte.intensita === i.id}
                        onClick={() => setRisposte((p) => ({ ...p, intensita: i.id }))}
                        titolo={t(`quiz.intensita.${i.id}.label`)}
                        sottotitolo={t(`quiz.intensita.${i.id}.hint`)}
                      />
                    ))}
                  </div>
                </>
              ) : null}

              {passo === 4 ? (
                <>
                  <h2 className="font-display text-3xl font-medium leading-tight text-ink">{t('quiz.noteAmate.titolo')}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t('quiz.noteAmate.lead')}</p>
                  <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {QUIZ_GRUPPI_NOTE.map((g) => (
                      <OpzioneCard
                        key={g.id}
                        multi
                        attivo={risposte.noteAmate.includes(g.id)}
                        onClick={() => toggleNotaAmata(g.id)}
                        titolo={tl(g.label)}
                        sottotitolo={t('quiz.gruppi.esempio', { esempio: tl(g.esempio) })}
                      />
                    ))}
                  </div>
                </>
              ) : null}

              {passo === 5 ? (
                <>
                  <h2 className="font-display text-3xl font-medium leading-tight text-ink">{t('quiz.noteEvitate.titolo')}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t('quiz.noteEvitate.lead')}</p>
                  {notaEvitabile.length === 0 ? (
                    <p className="mt-5 rounded-2xl border border-dashed border-line bg-raised/50 px-4 py-5 text-sm text-muted">
                      {t('quiz.noteEvitate.tutteSelezionate')}
                    </p>
                  ) : (
                    <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {notaEvitabile.map((g) => (
                        <OpzioneCard
                          key={g.id}
                          multi
                          attivo={risposte.noteEvitate.includes(g.id)}
                          onClick={() => toggleNotaEvitata(g.id)}
                          titolo={tl(g.label)}
                          sottotitolo={t('quiz.gruppi.esempio', { esempio: tl(g.esempio) })}
                        />
                      ))}
                    </div>
                  )}
                </>
              ) : null}
            </div>

            {/* Navigazione */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <button
                type="button"
                onClick={indietro}
                disabled={passo === 0}
                className="btn-outline"
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                {t('quiz.nav.indietro')}
              </button>
              <div className="flex flex-wrap items-center gap-2">
                {passiOpcionali ? (
                  <button type="button" onClick={salta} className="btn-ghost text-muted hover:text-ink">
                    {t('quiz.nav.salta')}
                  </button>
                ) : null}
                <button type="button" onClick={avanti} className="btn-primary">
                  {passo === TOTALE_PASSI - 1 ? t('quiz.nav.scopri') : t('quiz.nav.avanti')}
                  {passo === TOTALE_PASSI - 1 ? (
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* RIEPILOGO RISPOSTE */}
            <div className="card-raised overflow-hidden border-brass/35">
              <div className="relative overflow-hidden bg-ink px-5 py-6 text-paper sm:px-8 sm:py-7">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-hi/70 to-transparent" aria-hidden="true" />
                <div
                  className="pointer-events-none absolute -end-16 -top-20 h-64 w-64 rounded-full"
                  style={{ background: 'radial-gradient(closest-side, rgb(var(--c-brass) / 0.3), transparent)' }}
                  aria-hidden="true"
                />
                <div className="relative flex flex-wrap items-end justify-between gap-4">
                  <div className="max-w-2xl">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-paper/60">{t('quiz.riepilogo.eyebrow')}</p>
                    <h2 className="mt-2 font-display text-3xl font-medium leading-tight sm:text-4xl">
                      {risultati.length > 0
                        ? t('quiz.riepilogo.conteggio', { n: risultati.length })
                        : t('quiz.riepilogo.nessunaCorrispondenza')}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-paper/75">{t('quiz.riepilogo.descrizione')}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={indietro} className="btn border border-paper/25 bg-paper/10 text-paper hover:bg-paper/20">
                      <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" /> {t('quiz.riepilogo.modifica')}
                    </button>
                    <button type="button" onClick={ricomincia} className="btn bg-paper text-ink hover:bg-paper/90">
                      <RotateCcw className="h-4 w-4" aria-hidden="true" /> {t('quiz.riepilogo.rifai')}
                    </button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-x-6 gap-y-3.5 px-5 py-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{t('quiz.passi.budget')}</p>
                  <p className="mt-1 text-sm font-medium text-ink">{etichettaBudget}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{t('quiz.riepilogo.intensita')}</p>
                  <p className="mt-1 text-sm font-medium text-ink">{etichettaIntensita}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{t('quiz.passi.stagioni')}</p>
                  <p className="mt-1 text-sm font-medium text-ink">
                    {risposte.stagioni.length
                      ? risposte.stagioni.map((s) => tl(s)).join(', ')
                      : t('quiz.riepilogo.nessunaPreferenza')}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{t('quiz.passi.contesti')}</p>
                  <p className="mt-1 text-sm font-medium text-ink">
                    {risposte.occasioni.length
                      ? risposte.occasioni.map((o) => tl(o)).join(', ')
                      : t('quiz.riepilogo.nessunaPreferenza')}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{t('quiz.riepilogo.noteAmate')}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {gruppiAmarti.length ? (
                      gruppiAmarti.map((g) => (
                        <span key={g.id} className="chip !bg-sage/15 !py-1 text-[11px] !text-sage">
                          {tl(g.label)}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm font-medium text-ink">{t('quiz.riepilogo.nessunaPreferenza')}</span>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{t('quiz.riepilogo.noteEvitate')}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {gruppiEvitare.length ? (
                      gruppiEvitare.map((g) => (
                        <span key={g.id} className="chip !border-wine/30 !bg-wine/10 !py-1 text-[11px] !text-wine">
                          {tl(g.label)}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm font-medium text-ink">{t('quiz.riepilogo.nessuna')}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {risultati.length === 0 ? (
              <EmptyState
                className="mt-6"
                icona={<Sparkles className="h-6 w-6" aria-hidden="true" />}
                titolo={t('quiz.vuoto.titolo')}
                testo={t('quiz.vuoto.testo')}
                azione={
                  <button type="button" onClick={ricomincia} className="btn-primary">
                    {t('quiz.riepilogo.rifai')}
                  </button>
                }
              />
            ) : (
              <>
                <SectionHeading
                  className="mt-10"
                  eyebrow={t('quiz.risultati.eyebrow')}
                  titolo={t('quiz.risultati.titolo')}
                  sottotitolo={t('quiz.risultati.sottotitolo')}
                  azione={
                    <button type="button" onClick={ricomincia} className="btn-outline">
                      <RotateCcw className="h-4 w-4" aria-hidden="true" /> {t('quiz.riepilogo.rifai')}
                    </button>
                  }
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {risultatiVisibili.map((r) => (
                    <div key={r.fragranza.id} className="flex flex-col gap-2">
                      <FragranceCard fragranza={r.fragranza} affinita={r.affinita} className="flex-1" />
                      {r.gruppiTrovati.length ? (
                        <p className="px-1 text-[11px] leading-relaxed text-muted">
                          <span className="font-semibold text-ink">{t('quiz.risultati.noteAmateTrovate')}</span>{' '}
                          {r.gruppiTrovati.map((g) => tl(g)).join(', ')}.
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
                {visibili < risultati.length ? (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibili((v) => v + PER_PAGINA)}
                      className="btn-outline"
                    >
                      {t('quiz.risultati.mostraAltre', { n: risultati.length - visibili })}
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
                <p className="mt-5 rounded-2xl border border-line bg-surface/80 px-4 py-3.5 text-xs leading-relaxed text-muted">
                  <strong className="font-semibold text-ink">{t('quiz.nota.titolo')}</strong> {t('quiz.nota.testo')}
                </p>
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}
