import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Search,
  SearchX,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../store/AppStore';
import { useRoute, navigate } from '../lib/router';
import {
  FILTRI_DEFAULT,
  applicaFiltri,
  chipFiltriAttivi,
  filtriAQuery,
  filtriDaQuery,
  limitiCatalogo,
  rimuoviChip,
  type CatalogFilters,
} from '../lib/filters';
import { FAMIGLIE, FAMIGLIE_INFO, ORDINAMENTI } from '../data/metadati';
import { linkProfilo, prezzoPartenza } from '../lib/fragrance';
import { cn, formatEuro, rgba, useDebouncedValue } from '../lib/utils';
import { useI18n } from '../i18n';
import { FilterPanel } from '../components/FilterPanel';
import { FragranceCard } from '../components/FragranceCard';
import { EmptyState, Modal } from '../components/ui';
import { MazzoProfumi, FiligranaOro } from '../components/Ornamenti';
import { ProfumoRailHero, type ProfumoRailItem } from '../components/ui/product-rail-gallery';
import { LiquidButton } from '../components/ui/liquid-glass-button';
import { ParticleTitle } from '../components/ui/particle-title';

const PAGINA = 24;

/** Selezione curata per la rastrelliera del hero: ordine pensato per il ritmo cromatico. */
const SELEZIONE_RASTRELLIERA = [
  'acqua-di-parma-colonia',
  'diptyque-tam-dao',
  'mugler-angel-edp',
  'gucci-bloom-edp',
  'guerlain-shalimar',
  'dior-sauvage-edp',
  'chanel-n5',
  'byredo-gypsy-water',
  'creed-aventus',
] as const;

export function Catalogo() {
  const route = useRoute();
  const { catalogo, setUltimaRicerca } = useApp();
  const { t, tl, td } = useI18n();

  const [filtri, setFiltri] = useState<CatalogFilters>(() => filtriDaQuery(route.query));
  const [testo, setTesto] = useState(filtri.q);
  const testoDebounced = useDebouncedValue(testo, 220);
  const [drawerAperto, setDrawerAperto] = useState(false);
  const [visibili, setVisibili] = useState(PAGINA);

  const ultimaQuery = useRef<string | null>(null);
  const sentinellaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = t('catalogo.titoloDocumento');
  }, [t]);

  const aggiorna = useCallback((patch: Partial<CatalogFilters>) => {
    setFiltri((prev) => ({ ...prev, ...patch }));
  }, []);

  /* --- Sincronizzazione filtri → URL --- */
  useEffect(() => {
    const qs = filtriAQuery(filtri).toString();
    if (ultimaQuery.current === qs) return;
    ultimaQuery.current = qs;
    navigate(qs ? `/catalogo?${qs}` : '/catalogo', { replace: true, keepScroll: true });
    if (qs) setUltimaRicerca(qs);
  }, [filtri, setUltimaRicerca]);

  /* --- Variazioni esterne dell'URL (link, tasto indietro, header) → filtri --- */
  useEffect(() => {
    const incoming = route.query.toString();
    if (incoming === ultimaQuery.current) return;
    ultimaQuery.current = incoming;
    const nuovi = filtriDaQuery(route.query);
    setFiltri(nuovi);
    setTesto(nuovi.q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.raw]);

  /* --- Ricerca istantanea con debounce --- */
  // Applica il valore debounced solo quando ha raggiunto l'input corrente:
  // così una navigazione URL esterna non viene sovrascritta da un valore vecchio.
  useEffect(() => {
    if (testoDebounced === testo && testoDebounced !== filtri.q) aggiorna({ q: testoDebounced });
  }, [testoDebounced, testo, aggiorna, filtri.q]);

  /* --- Se il filtro q viene azzerato o modificato da chip/reset, riallinea l'input --- */
  useEffect(() => {
    if (filtri.q !== testoDebounced && filtri.q !== testo) setTesto(filtri.q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtri.q]);

  const limiti = useMemo(() => limitiCatalogo(catalogo), [catalogo]);
  // `t` cambia identità a ogni cambio lingua: i memo si ricalcolano così ordinamento
  // (confrontaTesti segue il locale attivo) ed etichette dei chip restano aggiornati.
  const risultati = useMemo(() => applicaFiltri(catalogo, filtri, limiti), [catalogo, filtri, limiti, t]);
  const chips = useMemo(() => chipFiltriAttivi(filtri, limiti), [filtri, limiti, t]);

  const conteggioFamiglie = useMemo(() => {
    const mappa = new Map<string, number>();
    for (const f of catalogo) mappa.set(f.famiglia_principale, (mappa.get(f.famiglia_principale) ?? 0) + 1);
    return mappa;
  }, [catalogo]);

  const pezziRastrelliera = useMemo<ProfumoRailItem[]>(() => {
    const perId = new Map(catalogo.map((f) => [f.id, f]));
    return SELEZIONE_RASTRELLIERA.flatMap((id) => {
      const f = perId.get(id);
      if (!f || !f.immagine?.url) return [];
      const prezzo = prezzoPartenza(f);
      return [
        {
          id: f.id,
          name: `${f.nome} · ${f.brand}`,
          description: td(f.id, f.descrizione_breve),
          image: f.immagine.url,
          tag: prezzo > 0 ? formatEuro(prezzo) : undefined,
          details: [
            tl(f.famiglia_principale),
            tl(f.concentrazione),
            t('catalogo.railDal', { anno: f.anno }),
            prezzo > 0 ? t('catalogo.railDaPrezzo', { prezzo: formatEuro(prezzo) }) : t('catalogo.railPrezzoNd'),
          ],
          href: linkProfilo(f),
        },
      ];
    });
  }, [catalogo, t, tl, td]);

  useEffect(() => {
    setVisibili(PAGINA);
  }, [filtri]);

  const hasMore = visibili < risultati.length;

  useEffect(() => {
    if (!hasMore) return;
    const nodo = sentinellaRef.current;
    if (!nodo || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibili((v) => Math.min(v + PAGINA, risultati.length));
        }
      },
      { rootMargin: '480px 0px' },
    );
    observer.observe(nodo);
    return () => observer.disconnect();
  }, [hasMore, visibili, risultati.length]);

  const reset = useCallback(() => {
    setFiltri({ ...FILTRI_DEFAULT });
    setTesto('');
  }, []);

  const toggleFamiglia = (fam: (typeof FAMIGLIE)[number]) => {
    aggiorna({
      famiglie: filtri.famiglie.includes(fam)
        ? filtri.famiglie.filter((f) => f !== fam)
        : [...filtri.famiglie, fam],
    });
  };

  const visibiliProfumi = risultati.slice(0, visibili);
  const filtriAttivi = chips.length > 0;

  // Il titolo del hero contiene un'enfasi in corsivo: il segnaposto {enfasi} viene
  // sostituito dal frammento <em> così che ogni lingua possa riordinare la frase.
  const [titoloHeroPrima, titoloHeroDopo = ''] = t('catalogo.heroTitolo').split('{enfasi}');
  // Testo piano per il canvas del Particle Title (senza segnaposto né tag).
  const titoloHeroTesto = `${titoloHeroPrima}${t('catalogo.heroTitoloEnfasi')}${titoloHeroDopo}`.replace(/\s+/g, ' ').trim();

  return (
    <div className="pb-16">
      {/* HERO */}
      <section className="wrap overflow-x-clip pt-8 md:pt-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end">
          <div className="animate-fade-up">
            <p className="eyebrow">{t('catalogo.heroEyebrow')}</p>
            <ParticleTitle
              as="h1"
              text={titoloHeroTesto}
              align="start"
              className="mt-3 max-w-2xl"
              heightClassName="h-[240px] sm:h-[270px] lg:h-[300px]"
              headingClassName="font-display text-[2.6rem] font-medium leading-[1.02] tracking-tight text-ink sm:text-5xl lg:text-[3.8rem]"
            >
              {titoloHeroPrima}
              <em className="italic text-gilded">{t('catalogo.heroTitoloEnfasi')}</em>
              {titoloHeroDopo}
            </ParticleTitle>
            <FiligranaOro className="mt-4" />
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
              {t('catalogo.heroLead')}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <LiquidButton href="#/quiz" variant="primary" size="lg">
                <Sparkles className="h-[18px] w-[18px]" aria-hidden="true" />
                {t('catalogo.ctaQuiz')}
              </LiquidButton>
              <LiquidButton href="#/routine" variant="outline" size="lg">
                {t('catalogo.ctaRoutine')}
              </LiquidButton>
            </div>
          </div>

          <div className="flex animate-fade-up items-center justify-center animation-delay-150 lg:pb-20">
            <MazzoProfumi className="max-w-[270px] sm:max-w-[340px] lg:max-w-[420px]" />
          </div>
        </div>

        {pezziRastrelliera.length > 0 ? (
          <div className="mt-8 animate-fade-up animation-delay-150 md:mt-10">
            <ProfumoRailHero
              items={pezziRastrelliera}
              eyebrow={t('catalogo.railEyebrow')}
              heading={t('catalogo.railTitolo')}
              caption={t('catalogo.railDidascalia')}
              labels={{
                front: t('catalogo.railFronte'),
                back: t('catalogo.railRetro'),
                close: t('catalogo.railChiudi'),
                show: t('catalogo.railMostra'),
              }}
              detailLinkLabel={t('catalogo.railApriSchedaCompleta')}
              roleDescription={t('catalogo.railRuolo')}
              autoplay
              interval={3200}
              action={
                <>
                  <p className="hidden flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-muted sm:flex">
                    <span className="inline-flex items-center gap-1">
                      <kbd className="rounded border border-line bg-raised px-1.5 py-0.5 text-[10px] font-semibold text-ink">←</kbd>
                      <kbd className="rounded border border-line bg-raised px-1.5 py-0.5 text-[10px] font-semibold text-ink">→</kbd>
                      {t('catalogo.railScorrere')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <kbd className="rounded border border-line bg-raised px-1.5 py-0.5 text-[10px] font-semibold text-ink">{t('catalogo.railInvio')}</kbd>
                      {t('catalogo.railApriScheda')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t('catalogo.railTrascina')}</span>
                  </p>
                  <p className="text-xs leading-relaxed text-muted sm:hidden">
                    {t('catalogo.railMobile')}
                  </p>
                </>
              }
              className="rounded-[2rem] border border-line shadow-soft"
            />
          </div>
        ) : null}
      </section>

      {/* MACRO-CATEGORIE */}
      <section className="wrap mt-12" aria-labelledby="titolo-famiglie">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">{t('catalogo.famiglieEyebrow')}</p>
            <h2 id="titolo-famiglie" className="mt-1 font-display text-2xl font-medium tracking-tight text-ink sm:text-3xl">
              {t('catalogo.famiglieTitolo')}
            </h2>
          </div>
          <p className="text-xs text-muted">{t('catalogo.famiglieHint')}</p>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {FAMIGLIE.map((fam) => {
            const info = FAMIGLIE_INFO[fam];
            const attiva = filtri.famiglie.includes(fam);
            const count = conteggioFamiglie.get(fam) ?? 0;
            return (
              <button
                key={fam}
                type="button"
                aria-pressed={attiva}
                onClick={() => toggleFamiglia(fam)}
                className={cn(
                  'group relative flex flex-col items-start overflow-hidden rounded-2xl border p-3.5 text-start transition-all duration-200 hover:-translate-y-0.5',
                  attiva
                    ? 'border-ink bg-ink text-paper shadow-lift ring-1 ring-brass/50'
                    : 'border-line bg-surface hover:border-brass/45 hover:shadow-soft',
                )}
              >
                <span
                  className="mb-2.5 flex h-7 w-full items-center justify-between"
                  aria-hidden="true"
                >
                  <span
                    className="h-2.5 w-9 rounded-full"
                    style={{ backgroundColor: attiva ? info.colore : rgba(info.colore, 0.9) }}
                  />
                  <span
                    className={cn(
                      'text-[11px] font-semibold tabular-nums',
                      attiva ? 'text-paper/70' : 'text-muted',
                    )}
                  >
                    {t('catalogo.famigliaConteggio', { n: count })}
                  </span>
                </span>
                <span className="font-display text-lg font-medium leading-tight">{tl(fam)}</span>
                <span
                  className={cn(
                    'mt-1 line-clamp-2 text-[11px] leading-snug',
                    attiva ? 'text-paper/70' : 'text-muted',
                  )}
                >
                  {tl(info.descrizione)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* CATALOGO + FILTRI */}
      <section className="wrap mt-10" aria-label={t('catalogo.sezioneCatalogo')}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          {/* Sidebar desktop */}
          <aside className="hidden lg:block" aria-label={t('catalogo.filtriCatalogo')}>
            <div className="sticky top-20 max-h-[calc(100vh-5.75rem)] overflow-y-auto rounded-3xl border border-line bg-surface/80 p-4 shadow-soft backdrop-blur-sm">
              <FilterPanel
                idPrefix="side"
                filtri={filtri}
                limiti={limiti}
                catalogo={catalogo}
                onChange={aggiorna}
                onReset={reset}
              />
            </div>
          </aside>

          {/* Colonna risultati */}
          <div className="min-w-0">
            <div className="card-raised p-3.5 sm:p-4">
              <div className="flex flex-col gap-3" role="search">
                <label className="relative block">
                  <span className="sr-only">{t('catalogo.cercaSrOnly')}</span>
                  <Search
                    className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={testo}
                    onChange={(e) => setTesto(e.target.value)}
                    placeholder={t('catalogo.cercaPlaceholder')}
                    className="input !rounded-full !py-3 !ps-11 !pe-10 !text-[15px]"
                  />
                  {testo ? (
                    <button
                      type="button"
                      onClick={() => {
                        setTesto('');
                        aggiorna({ q: '' });
                      }}
                      className="absolute end-3 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-ink/10 hover:text-ink"
                      aria-label={t('catalogo.cancellaRicerca')}
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <p className="text-sm text-muted" aria-live="polite" aria-atomic="true">
                    <strong className="font-semibold text-ink">{t('catalogo.risultati', { n: risultati.length })}</strong>{' '}
                    {filtriAttivi
                      ? t('catalogo.risultatiSuTotale', { totale: catalogo.length })
                      : t('catalogo.risultatiNelCatalogo')}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDrawerAperto(true)}
                      className="btn-outline !py-2.5 text-[13px] lg:hidden"
                      aria-haspopup="dialog"
                    >
                      <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                      {t('catalogo.filtri')}
                      {chips.length > 0 ? (
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brass px-1.5 text-[10px] font-semibold text-white tabular-nums dark:text-[#1c1813]">
                          {chips.length}
                        </span>
                      ) : null}
                    </button>
                    <label className="flex items-center gap-2 text-xs text-muted">
                      <span className="hidden sm:inline">{t('catalogo.ordinaPer')}</span>
                      <span className="sr-only sm:hidden">{t('catalogo.ordinaPer')}</span>
                      <select
                        value={filtri.ord}
                        onChange={(e) => aggiorna({ ord: e.target.value })}
                        className="input !w-auto !rounded-full !py-2.5 !text-[13px]"
                      >
                        {ORDINAMENTI.map((o) => (
                          <option key={o.value} value={o.value}>
                            {tl(o.label)}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              </div>

              {filtriAttivi ? (
                <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-line/70 pt-3.5">
                  {chips.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setFiltri((prev) => rimuoviChip(prev, chip))}
                      className="chip-button !bg-raised !py-1.5 text-[11px]"
                      aria-label={t('catalogo.rimuoviFiltro', { filtro: chip.label })}
                    >
                      {chip.label}
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  ))}
                  <button type="button" onClick={reset} className="ms-1 text-xs font-medium text-brass underline underline-offset-4 hover:text-ink">
                    {t('catalogo.azzeraTutti')}
                  </button>
                </div>
              ) : null}
            </div>

            {risultati.length === 0 ? (
              <EmptyState
                className="mt-6"
                icona={<SearchX className="h-6 w-6" aria-hidden="true" />}
                titolo={t('catalogo.vuotoTitolo')}
                testo={t('catalogo.vuotoTesto')}
                azione={
                  <button type="button" onClick={reset} className="btn-primary">
                    {t('catalogo.vuotoCta')}
                  </button>
                }
              />
            ) : (
              <>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {visibiliProfumi.map((f) => (
                    <FragranceCard key={f.id} fragranza={f} className="animate-fade-up" />
                  ))}
                </div>
                <p className="mt-5 text-center text-xs text-muted" aria-live="polite">
                  {t('catalogo.mostrate', {
                    n: risultati.length,
                    mostrate: visibiliProfumi.length,
                    totale: risultati.length,
                  })}
                </p>
                {hasMore ? (
                  <div ref={sentinellaRef} className="mt-4 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibili((v) => Math.min(v + PAGINA, risultati.length))}
                      className="btn-outline"
                    >
                      {t('catalogo.caricaAltre')}
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </section>

      {/* DRAWER FILTRI MOBILE */}
      <Modal
        open={drawerAperto}
        onClose={() => setDrawerAperto(false)}
        titolo={t('catalogo.filtri')}
        descrizione={t('catalogo.drawerDescrizione', { n: risultati.length })}
        variante="drawer"
        footer={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={reset}
              disabled={!filtriAttivi}
              className="btn-outline flex-1 justify-center"
            >
              {t('catalogo.azzera')}
            </button>
            <button type="button" onClick={() => setDrawerAperto(false)} className="btn-primary flex-[1.4] justify-center">
              {t('catalogo.mostraRisultati', { n: risultati.length })}
            </button>
          </div>
        }
      >
        <FilterPanel
          idPrefix="mob"
          filtri={filtri}
          limiti={limiti}
          catalogo={catalogo}
          onChange={aggiorna}
          onReset={reset}
        />
      </Modal>
    </div>
  );
}
