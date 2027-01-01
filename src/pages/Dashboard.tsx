import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronRight,
  GitCompare,
  Heart,
  Info,
  Shirt,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ClimaSpruzzi, ContestoSpruzzi } from '../lib/fragrance';
import type { Fragrance, PuntoCorpo } from '../types/fragrance';
import { useApp } from '../store/AppStore';
import {
  CLIMI_SPRUZZI,
  CONTESTI_SPRUZZI,
  ETICHETTE_ALTERNATIVE,
  badgeConcentrazione,
  descrizionePunti,
  etichettaFormato,
  euroPerMl,
  euroPerMlFormato,
  migliorFormatoPerMl,
  pianoSpruzzi,
  prezzoPartenza,
  prezzoMedioFormato,
  punteggioProiezione,
} from '../lib/fragrance';
import {
  CONCENTRAZIONI_INFO,
  DISCLAIMER_PREZZI,
  DISCLAIMER_RESa,
  FAMIGLIE_INFO,
  PUNTI_CORPO,
  STAGIONI,
  STAGIONI_LABEL,
} from '../data/metadati';
import { cn, formatEuro, formatNumero } from '../lib/utils';
import { useI18n, type Chiave } from '../i18n';
import { BodyMap } from '../components/BodyMap';
import { BottleStage } from '../components/BottleStage';
import { AccordiBars, DayNightChart, OlfactoryTimeline, SeasonRadar } from '../components/charts';
import { FragranceCard } from '../components/FragranceCard';
import { BarraPunteggio, EmptyState, SectionHeading } from '../components/ui';
import { FiligranaOro } from '../components/Ornamenti';

const PIRAMIDE = [
  { chiave: 'testa', colore: '#D9B36C' },
  { chiave: 'cuore', colore: '#C48B9F' },
  { chiave: 'fondo', colore: '#8B6F52' },
] as const;

const COLORI_LABEL_ALTERNATIVA = [
  'bg-sage/15 text-sage',
  'bg-wine/15 text-wine',
  'bg-brass/15 text-brass',
];

const SCIA_CHIAVE: Record<string, Chiave> = {
  Intensa: 'dashboard.sciaDescrizione.intensa',
  Marcata: 'dashboard.sciaDescrizione.marcata',
  Moderata: 'dashboard.sciaDescrizione.moderata',
  Intima: 'dashboard.sciaDescrizione.intima',
};

export function Dashboard({ id }: { id: string }) {
  const {
    catalogo,
    isPreferito,
    togglePreferito,
    isInConfronto,
    toggleConfronto,
    statoCollezione,
    toggleCollezione,
    checklist,
    setChecklistVoce,
    ultimaRicerca,
    notify,
  } = useApp();
  const { t, tl, td, lingua } = useI18n();

  const fragranza = useMemo(() => catalogo.find((x) => x.id === id), [catalogo, id]);

  const [zoom, setZoom] = useState(false);
  const [contesto, setContesto] = useState<ContestoSpruzzi>('quotidiano');
  const [clima, setClima] = useState<ClimaSpruzzi>('mite');
  const [puntoSelezionato, setPuntoSelezionato] = useState<PuntoCorpo | null>(null);

  const piano = useMemo(
    () => (fragranza ? pianoSpruzzi(fragranza, contesto, clima) : null),
    // `lingua` rientra tra le dipendenze: i consigli sono già localizzati da pianoSpruzzi.
    [fragranza, contesto, clima, lingua],
  );

  const alternative = useMemo(() => {
    if (!fragranza) return [] as Fragrance[];
    return fragranza.abbinamenti.alternative_id
      .map((aid) => catalogo.find((x) => x.id === aid))
      .filter((x): x is Fragrance => Boolean(x));
  }, [fragranza, catalogo]);

  useEffect(() => {
    document.title = fragranza
      ? t('dashboard.titoloPagina', { nome: fragranza.nome, brand: fragranza.brand })
      : t('dashboard.titoloNonTrovato');
  }, [fragranza, t]);

  if (!fragranza || !piano) {
    return (
      <div className="wrap py-16">
        <EmptyState
          icona={<Info className="h-6 w-6" aria-hidden="true" />}
          titolo={t('dashboard.nonTrovata.titolo')}
          testo={t('dashboard.nonTrovata.testo')}
          azione={
            <a href="#/catalogo" className="btn-primary">
              {t('dashboard.nonTrovata.azione')}
            </a>
          }
        />
      </div>
    );
  }

  const f = fragranza;
  const accento = f.immagine?.colore_accento || FAMIGLIE_INFO[f.famiglia_principale]?.colore || '#B08D57';
  const infoConc = CONCENTRAZIONI_INFO[f.concentrazione];
  const preferito = isPreferito(f.id);
  const inConfronto = isInConfronto(f.id);
  const stato = statoCollezione(f.id);
  const linkRitorno = ultimaRicerca ? `#/catalogo?${ultimaRicerca}` : '#/catalogo';

  const migliore = migliorFormatoPerMl(f);
  const prezzoDa = prezzoPartenza(f);
  const perMl = euroPerMl(f);

  const puntiConsigliati = piano.punti;
  const puntoAttivo: PuntoCorpo = puntoSelezionato ?? puntiConsigliati[0] ?? f.guida_uso.punti_consigliati[0] ?? 'lati_collo';
  const dettaglioPunto = PUNTI_CORPO[puntoAttivo];

  const stagioniOrdinate = [...STAGIONI].sort((a, b) => f.stagioni[b.value] - f.stagioni[a.value]);
  const stagioniBuone = STAGIONI.filter((s) => f.stagioni[s.value] >= 60).map((s) => tl(s.label));

  const etichetteMetriche: Array<{ label: string; valore: number; extra: string }> = [
    {
      label: t('dashboard.metriche.longevita'),
      valore: f.metriche.punteggio_longevita,
      extra: t('dashboard.metriche.ore', { min: f.metriche.longevita_ore_min, max: f.metriche.longevita_ore_max }),
    },
    {
      label: t('dashboard.metriche.scia'),
      valore: f.metriche.punteggio_scia,
      extra: tl(f.metriche.scia),
    },
    {
      label: t('dashboard.metriche.proiezione'),
      valore: punteggioProiezione(f),
      extra: tl(String(f.metriche.proiezione)),
    },
    {
      label: t('dashboard.metriche.versatilita'),
      valore: f.metriche.versatilita,
      extra: t('dashboard.metriche.su5'),
    },
    {
      label: t('dashboard.metriche.qualitaPrezzo'),
      valore: f.metriche.rapporto_qualita_prezzo,
      extra: t('dashboard.metriche.su5'),
    },
    {
      label: t('dashboard.metriche.valutazioneMedia'),
      valore: f.metriche.valutazione_media,
      extra: t('dashboard.metriche.su5'),
    },
  ];

  const vociChecklist = [0, 1, 2, 3, 4, 5].map((i) => t(`dashboard.checklist.voce${i}`));
  const fatti = vociChecklist.reduce(
    (n, _, i) => n + (checklist[`${f.id}:${i}`] ? 1 : 0),
    0,
  );

  const onConfronto = () => {
    const esito = toggleConfronto(f.id);
    if (esito === 'added') notify(t('dashboard.toast.confrontoAggiunto'));
    else if (esito === 'removed') notify(t('dashboard.toast.confrontoRimosso'));
  };

  const formatiOrdinati = [...f.prezzi_formati].sort((a, b) => {
    const ordTipo: Record<string, number> = { Retail: 0, Tester: 1, Decant: 2, Sample: 3 };
    const ta = ordTipo[a.tipo] ?? 9;
    const tb = ordTipo[b.tipo] ?? 9;
    return ta - tb || a.formato_ml - b.formato_ml;
  });

  const etichettaContesto = tl(CONTESTI_SPRUZZI.find((c) => c.value === contesto)?.label ?? contesto);
  const etichettaClima = tl(CLIMI_SPRUZZI.find((c) => c.value === clima)?.label ?? clima);
  const sciaTradotta = tl(f.metriche.scia);

  return (
    <div className="pb-16">
      {/* BREADCRUMB + RITORNO */}
      <div className="wrap pt-6">
        <nav aria-label={t('dashboard.breadcrumb.aria')} className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
          <a href="#/catalogo" className="transition-colors hover:text-ink">
            {t('nav.catalogo')}
          </a>
          <ChevronRight className="h-3 w-3 rtl:rotate-180" aria-hidden="true" />
          <a
            href={`#/catalogo?fam=${encodeURIComponent(f.famiglia_principale)}`}
            className="transition-colors hover:text-ink"
          >
            {tl(f.famiglia_principale)}
          </a>
          <ChevronRight className="h-3 w-3 rtl:rotate-180" aria-hidden="true" />
          <span className="text-ink/80" aria-current="page">
            {f.brand} · {f.nome}
          </span>
        </nav>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <a href={linkRitorno} className="btn-ghost !px-2 text-xs">
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            {ultimaRicerca ? t('dashboard.ritorno.risultati') : t('dashboard.ritorno.catalogo')}
          </a>
          <div className="hidden items-center gap-2 sm:flex">
            <a href="#/confronta" className="btn-ghost !px-3 text-xs text-muted hover:text-ink">
              <GitCompare className="h-4 w-4" aria-hidden="true" /> {t('dashboard.vaiConfronto')}
            </a>
            <a href="#/calcolatore" className="btn-ghost !px-3 text-xs text-muted hover:text-ink">
              <Sparkles className="h-4 w-4" aria-hidden="true" /> {t('footer.linkCalcolatore')}
            </a>
          </div>
        </div>
      </div>

      {/* HERO */}
      <section className="wrap mt-4" aria-labelledby="titolo-profumo">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[minmax(0,440px)_minmax(0,1fr)]">
          {/* Immagine */}
          <BottleStage
            fragranza={f}
            zoomAttivo={zoom}
            className="mx-auto max-w-[320px] sm:max-w-[360px] lg:mx-0 lg:max-w-none"
          >
            <div className="pointer-events-none absolute start-4 top-4 z-20 flex flex-wrap gap-1.5 pe-14">
              <span className="badge bg-ink/90 text-paper backdrop-blur-sm">{badgeConcentrazione(f)}</span>
              <span className="badge border border-line/60 bg-raised/95 text-ink backdrop-blur-sm">
                {tl(f.fascia_prezzo)}
              </span>
              {f._custom ? <span className="badge bg-sage text-white backdrop-blur-sm">{t('dashboard.importato')}</span> : null}
            </div>
            <button
              type="button"
              onClick={() => setZoom((z) => !z)}
              aria-pressed={zoom}
              className="icon-btn absolute bottom-4 end-4 z-20"
              aria-label={zoom ? t('dashboard.zoom.riduciAria') : t('dashboard.zoom.ingrandisciAria')}
              title={zoom ? t('dashboard.zoom.riduci') : t('dashboard.zoom.ingrandisci')}
            >
              {zoom ? <ZoomOut className="h-4 w-4" aria-hidden="true" /> : <ZoomIn className="h-4 w-4" aria-hidden="true" />}
            </button>
            <p className="pointer-events-none absolute bottom-4 start-4 z-20 max-w-[56%] text-[11px] leading-snug text-ink/60">
              {f.immagine?.url ? t('dashboard.immagine.illustrativa') : t('dashboard.immagine.procedurale')}
            </p>
          </BottleStage>

          {/* Informazioni */}
          <div className="animate-fade-up">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: accento }} aria-hidden="true" />
              <span>{f.brand}</span>
              <span aria-hidden="true">·</span>
              <span>{tl(f.tipo_brand)}</span>
              <span aria-hidden="true">·</span>
              <span>{f.anno}</span>
            </div>
            <h1
              id="titolo-profumo"
              className="mt-2 font-display text-[2.5rem] font-medium leading-[1.04] tracking-tight text-ink sm:text-5xl"
            >
              {f.nome}
            </h1>
            <p className="mt-2 text-sm font-medium text-brass">
              {tl(f.famiglia_principale)} <span className="text-muted">·</span> {tl(f.sottofamiglia)}
            </p>
            <FiligranaOro className="mt-3.5" />
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink/85">{td(f.id, f.descrizione_breve)}</p>

            {/* Azioni */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => togglePreferito(f.id)}
                aria-pressed={preferito}
                className={cn(preferito ? 'btn-brass' : 'btn-outline')}
              >
                <Heart className={cn('h-4 w-4', preferito && 'fill-current')} aria-hidden="true" />
                {preferito ? t('dashboard.azioni.neiPreferiti') : t('dashboard.azioni.aggiungiPreferiti')}
              </button>
              <button
                type="button"
                onClick={onConfronto}
                aria-pressed={inConfronto}
                className={cn(inConfronto ? 'btn-primary' : 'btn-outline')}
              >
                <GitCompare className="h-4 w-4" aria-hidden="true" />
                {inConfronto ? t('dashboard.azioni.nelConfronto') : t('dashboard.azioni.confronta')}
              </button>
              <button
                type="button"
                onClick={() => toggleCollezione(f.id, 'posseduto')}
                aria-pressed={stato === 'posseduto'}
                className={cn(stato === 'posseduto' ? 'btn-primary' : 'btn-outline')}
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                {stato === 'posseduto' ? t('dashboard.azioni.posseduto') : t('dashboard.azioni.loPossiedo')}
              </button>
              <button
                type="button"
                onClick={() => toggleCollezione(f.id, 'wishlist')}
                aria-pressed={stato === 'wishlist'}
                className={cn(stato === 'wishlist' ? 'btn-brass' : 'btn-outline')}
              >
                <Bookmark className={cn('h-4 w-4', stato === 'wishlist' && 'fill-current')} aria-hidden="true" />
                {stato === 'wishlist' ? t('dashboard.azioni.inWishlist') : t('dashboard.azioni.wishlist')}
              </button>
            </div>

            {/* Sintesi prezzo/resa */}
            <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-line bg-surface px-4 py-3.5">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{t('dashboard.sintesi.prezzoPartenza')}</dt>
                <dd className="mt-1 font-display text-2xl font-medium text-ink">{prezzoDa > 0 ? formatEuro(prezzoDa) : '—'}</dd>
                <dd className="mt-0.5 text-[11px] text-muted">{t('dashboard.sintesi.prezzoPartenzaNota')}</dd>
              </div>
              <div className="rounded-2xl border border-line bg-surface px-4 py-3.5">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{t('dashboard.sintesi.costoMl')}</dt>
                <dd className="mt-1 font-display text-2xl font-medium text-ink">
                  {perMl > 0 ? `${formatEuro(perMl, 2)}` : '—'}
                  <span className="text-sm font-normal text-muted">{t('dashboard.unita.perMl')}</span>
                </dd>
                <dd className="mt-0.5 text-[11px] text-muted">{t('dashboard.sintesi.costoMlNota')}</dd>
              </div>
              <div className="rounded-2xl border border-line bg-surface px-4 py-3.5">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{t('dashboard.sintesi.resaStimata')}</dt>
                <dd className="mt-1 font-display text-2xl font-medium text-ink">
                  {f.metriche.longevita_ore_min}–{f.metriche.longevita_ore_max}
                  <span className="text-sm font-normal text-muted"> {t('comune.unitaOra')}</span>
                </dd>
                <dd className="mt-0.5 text-[11px] text-muted">
                  {t('dashboard.sintesi.scia', { scia: sciaTradotta.toLocaleLowerCase(lingua === 'it' ? 'it' : undefined) })}
                </dd>
              </div>
            </dl>

            {/* Metadati */}
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3.5 sm:grid-cols-3">
              {[
                { voce: t('dashboard.meta.profumiere'), valore: tl(f.profumiere) },
                { voce: t('dashboard.meta.anno'), valore: String(f.anno) },
                {
                  voce: t('dashboard.meta.concentrazione'),
                  valore: `${tl(infoConc?.nome ?? f.concentrazione)} · ${tl(infoConc?.oli ?? '')}`,
                },
                { voce: t('dashboard.meta.famiglia'), valore: tl(f.famiglia_principale) },
                { voce: t('dashboard.meta.profilo'), valore: tl(f.genere_percepito) },
                { voce: t('dashboard.meta.tipoBrand'), valore: tl(f.tipo_brand) },
              ].map((m) => (
                <div key={m.voce}>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{m.voce}</dt>
                  <dd className="mt-0.5 text-sm font-medium leading-snug text-ink">{m.valore}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-5 flex items-start gap-2 rounded-2xl border border-line bg-surface/80 px-4 py-3 text-xs leading-relaxed text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-ink">{t('dashboard.disclaimerPrezziTitolo')}</strong> {tl(DISCLAIMER_PREZZI)}
              </span>
            </p>
          </div>
        </div>
      </section>

      <div className="wrap mt-8 space-y-6">
        {/* PREZZI E FORMATI */}
        <section className="card p-5 sm:p-7" aria-labelledby="titolo-prezzi">
          <SectionHeading
            id="titolo-prezzi"
            eyebrow={t('dashboard.prezzi.eyebrow')}
            titolo={t('dashboard.prezzi.titolo')}
            sottotitolo={t('dashboard.prezzi.sottotitolo')}
          />

          <div className="overflow-x-auto rounded-2xl border border-line bg-raised/50">
            <table className="editorial-table min-w-[680px]">
              <caption className="sr-only">
                {t('dashboard.prezzi.caption', { nome: f.nome, brand: f.brand })}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{t('dashboard.prezzi.colFormato')}</th>
                  <th scope="col">{t('dashboard.prezzi.colTipo')}</th>
                  <th scope="col">{t('dashboard.prezzi.colPrezzo')}</th>
                  <th scope="col">{t('dashboard.prezzi.colPerMl')}</th>
                  <th scope="col">{t('dashboard.prezzi.colCanale')}</th>
                </tr>
              </thead>
              <tbody>
                {formatiOrdinati.map((r, i) => {
                  const miglioreRiga =
                    migliore !== null && migliore.formato_ml === r.formato_ml && migliore.tipo === r.tipo;
                  const prezzoMin = r.fascia_min;
                  const prezzoMax = r.fascia_max;
                  return (
                    <tr
                      key={`${r.tipo}-${r.formato_ml}-${i}`}
                      className={cn(miglioreRiga && 'bg-brass/10')}
                    >
                      <td className="whitespace-nowrap font-medium text-ink">
                        {etichettaFormato(r)}
                        {miglioreRiga ? (
                          <span className="badge ms-2 bg-brass text-white align-middle dark:text-[#1c1813]">
                            {t('dashboard.prezzi.migliorPerMl')}
                          </span>
                        ) : null}
                      </td>
                      <td>
                        <span
                          className={cn(
                            'badge border',
                            r.tipo === 'Retail'
                              ? 'border-line bg-raised text-ink'
                              : r.tipo === 'Tester'
                                ? 'border-amber/30 bg-amber/10 text-amber'
                                : 'border-sage/30 bg-sage/10 text-sage',
                          )}
                        >
                          {tl(r.tipo)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap tabular-nums text-ink">
                        {prezzoMin === prezzoMax
                          ? formatEuro(prezzoMin)
                          : `${formatEuro(prezzoMin)} – ${formatEuro(prezzoMax)}`}
                      </td>
                      <td className="whitespace-nowrap tabular-nums font-medium text-ink">
                        {formatEuro(euroPerMlFormato(r), 2)}
                        <span className="font-normal text-muted">{t('dashboard.unita.perMl')}</span>
                        <span className="block text-[11px] font-normal text-muted">
                          {t('dashboard.prezzi.medio', { prezzo: formatEuro(prezzoMedioFormato(r)) })}
                        </span>
                      </td>
                      <td className="text-xs leading-relaxed text-muted">{tl(r.nota_canale)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber/30 bg-amber/10 px-4 py-3.5 text-xs leading-relaxed text-ink/85">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber" aria-hidden="true" />
            <p>
              <strong className="font-semibold text-ink">{t('dashboard.prezzi.notaTitolo')}</strong> {tl(DISCLAIMER_PREZZI)}{' '}
              {t('dashboard.prezzi.notaExtra')}
            </p>
          </div>

          {/* CHECKLIST AUTENTICITÀ */}
          <div className="mt-6 rounded-3xl border border-line bg-raised/50 p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">{t('dashboard.checklist.eyebrow')}</p>
                <h3 className="mt-1 font-display text-2xl font-medium text-ink">{t('dashboard.checklist.titolo')}</h3>
              </div>
              <p className="text-xs font-medium tabular-nums text-muted">
                {t('dashboard.checklist.verificati', { fatti, totale: vociChecklist.length })}
              </p>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
              <div
                className="h-full rounded-full bg-sage transition-all duration-500"
                style={{ width: `${(fatti / vociChecklist.length) * 100}%` }}
              />
            </div>
            <ul className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">
              {vociChecklist.map((voce, i) => {
                const controllata = Boolean(checklist[`${f.id}:${i}`]);
                return (
                  <li key={voce}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={controllata}
                      onClick={() => setChecklistVoce(f.id, i, !controllata)}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-start text-[13px] leading-relaxed transition-colors',
                        controllata
                          ? 'border-sage/40 bg-sage/10 text-ink'
                          : 'border-line bg-raised/60 text-ink/80 hover:border-ink/25 hover:bg-ink/5',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors',
                          controllata ? 'border-sage bg-sage text-white' : 'border-line bg-raised',
                        )}
                        aria-hidden="true"
                      >
                        {controllata ? <Check className="h-3.5 w-3.5" /> : null}
                      </span>
                      <span className={cn(controllata && 'line-through decoration-sage/50')}>{voce}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-[11px] text-muted">{t('dashboard.checklist.notaSalvataggio')}</p>
          </div>
        </section>

        {/* PROFILO OLFATTIVO */}
        <section className="card p-5 sm:p-7" aria-labelledby="titolo-profilo">
          <SectionHeading
            id="titolo-profilo"
            eyebrow={t('dashboard.profilo.eyebrow')}
            titolo={t('dashboard.profilo.titolo')}
            sottotitolo={t('dashboard.profilo.sottotitolo')}
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Piramide */}
            <div>
              <h3 className="font-display text-xl font-medium text-ink">{t('dashboard.profilo.piramideTitolo')}</h3>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {PIRAMIDE.map((livello) => {
                  const note = f.piramide[livello.chiave];
                  return (
                    <div
                      key={livello.chiave}
                      className="flex flex-col rounded-2xl border border-line bg-raised/60 p-4"
                      style={{ borderTopColor: livello.colore, borderTopWidth: 3 }}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: livello.colore }}
                          aria-hidden="true"
                        />
                        <h4 className="text-sm font-semibold text-ink">
                          {t(`dashboard.piramide.${livello.chiave}.label`)}
                        </h4>
                      </div>
                      <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
                        {t(`dashboard.piramide.${livello.chiave}.tempo`)}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-muted">
                        {t(`dashboard.piramide.${livello.chiave}.descrizione`)}
                      </p>
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {note.length ? (
                          note.map((n) => (
                            <li
                              key={n}
                              className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-ink/90"
                            >
                              {tl(n)}
                            </li>
                          ))
                        ) : (
                          <li className="text-xs text-muted">{t('dashboard.profilo.noteNonDichiarate')}</li>
                        )}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Accordi */}
            <div>
              <h3 className="font-display text-xl font-medium text-ink">{t('dashboard.profilo.accordiTitolo')}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">{t('dashboard.profilo.accordiDescrizione')}</p>
              <div className="mt-4 rounded-2xl border border-line bg-raised/60 p-4">
                <AccordiBars accordi={f.accordi_principali} />
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="mt-8 rounded-3xl border border-line bg-raised/50 p-4 sm:p-5">
            <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h3 className="font-display text-xl font-medium text-ink">{t('dashboard.profilo.timelineTitolo')}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {t('dashboard.profilo.timelineDescrizione', {
                    min: f.metriche.longevita_ore_min,
                    max: f.metriche.longevita_ore_max,
                  })}
                </p>
              </div>
              <span className="badge border border-line bg-surface text-muted">{t('dashboard.profilo.stimaEditoriale')}</span>
            </div>
            <OlfactoryTimeline fragranza={f} />
          </div>

          {/* Metriche */}
          <div className="mt-8">
            <h3 className="font-display text-xl font-medium text-ink">{t('dashboard.profilo.metricheTitolo')}</h3>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
              {etichetteMetriche.map((m) => (
                <div key={m.label} className="rounded-2xl border border-line bg-raised/60 p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{m.label}</p>
                  <p className="mt-1.5 font-display text-[26px] font-medium leading-none text-ink">
                    {formatNumero(m.valore, 1)}
                    <span className="text-sm font-normal text-muted">{t('dashboard.unita.su5')}</span>
                  </p>
                  <p className="mt-1 text-xs font-medium text-ink/70">{m.extra}</p>
                  <BarraPunteggio valore={m.valore} max={5} etichetta={formatNumero(m.valore, 1)} />
                </div>
              ))}
            </div>
          </div>

          {/* Stagioni / giorno-notte / occasioni */}
          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-3xl border border-line bg-raised/50 p-4 sm:p-5">
              <h3 className="font-display text-xl font-medium text-ink">{t('dashboard.profilo.stagionalitaTitolo')}</h3>
              <p className="mt-1 text-xs text-muted">{t('dashboard.profilo.stagionalitaDescrizione')}</p>
              <SeasonRadar stagioni={f.stagioni} />
              <p className="mt-2 text-xs leading-relaxed text-muted">
                <strong className="font-semibold text-ink">{t('dashboard.profilo.stagioniMigliori')}</strong>{' '}
                {stagioniBuone.length
                  ? stagioniBuone.join(', ')
                  : t('dashboard.profilo.stagionePiuAdatta', {
                      stagione: tl(STAGIONI_LABEL[stagioniOrdinate[0]!.value]),
                    })}
              </p>
            </div>

            <div className="rounded-3xl border border-line bg-raised/50 p-4 sm:p-5">
              <h3 className="font-display text-xl font-medium text-ink">{t('dashboard.profilo.giornoNotteTitolo')}</h3>
              <p className="mt-1 text-xs text-muted">{t('dashboard.profilo.giornoNotteDescrizione')}</p>
              <div className="mt-3">
                <DayNightChart giorno={f.giorno_vs_notte.giorno} notte={f.giorno_vs_notte.notte} />
              </div>
            </div>

            <div className="rounded-3xl border border-line bg-raised/50 p-4 sm:p-5">
              <h3 className="font-display text-xl font-medium text-ink">{t('dashboard.profilo.occasioniTitolo')}</h3>
              <p className="mt-1 text-xs text-muted">{t('dashboard.profilo.occasioniDescrizione')}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {f.occasioni.map((o) => (
                  <li
                    key={o}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sage/30 bg-sage/10 px-3 py-1.5 text-xs font-medium text-ink"
                  >
                    <Check className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
                    {tl(o)}
                  </li>
                ))}
              </ul>
              <div className="mt-5 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>{t('dashboard.profilo.intensitaScia')}</span>
                  <span className="font-semibold text-ink">{sciaTradotta}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-brass"
                    style={{ width: `${Math.min(100, (f.metriche.punteggio_scia / 5) * 100)}%` }}
                  />
                </div>
                <p className="text-xs leading-relaxed text-muted">
                  {t(SCIA_CHIAVE[f.metriche.scia] ?? 'dashboard.sciaDescrizione.moderata')}
                </p>
              </div>
            </div>
          </div>

          <p className="mt-5 flex items-start gap-2 rounded-2xl border border-line bg-surface/80 px-4 py-3 text-xs leading-relaxed text-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
            <span>{tl(DISCLAIMER_RESa)}</span>
          </p>
        </section>

        {/* COME INDOSSARLO */}
        <section className="card p-5 sm:p-7" aria-labelledby="titolo-indossarlo">
          <SectionHeading
            id="titolo-indossarlo"
            eyebrow={t('dashboard.uso.eyebrow')}
            titolo={t('dashboard.uso.titolo')}
            sottotitolo={t('dashboard.uso.sottotitolo')}
          />

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
            {/* Mappa corporea */}
            <div className="rounded-3xl border border-line bg-raised/50 p-4 sm:p-5">
              <h3 className="text-center font-display text-lg font-medium text-ink">{t('dashboard.uso.mappaTitolo')}</h3>
              <BodyMap
                className="mt-3"
                punti={puntiConsigliati}
                selezionato={puntoAttivo}
                onSeleziona={setPuntoSelezionato}
                descrizione={t('dashboard.uso.mappaDescrizione', {
                  nome: f.nome,
                  punti: descrizionePunti(puntiConsigliati),
                })}
              />
              <div className="mt-4 rounded-2xl border border-line bg-surface px-4 py-3.5" aria-live="polite">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-ink">{tl(dettaglioPunto.label)}</p>
                  <span className="badge border border-line bg-raised text-muted">{tl(dettaglioPunto.zona)}</span>
                  {puntiConsigliati.includes(puntoAttivo) ? (
                    <span className="badge bg-brass text-white dark:text-[#1c1813]">{t('dashboard.uso.consigliatoOra')}</span>
                  ) : (
                    <span className="badge border border-line bg-raised text-muted">{t('dashboard.uso.facoltativo')}</span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{tl(dettaglioPunto.descrizione)}</p>
              </div>
            </div>

            {/* Selettore 3×3 + risultato */}
            <div>
              <h3 className="font-display text-xl font-medium text-ink">{t('dashboard.uso.quanteNebulizzate')}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {t('dashboard.uso.selettoreIntro')}{' '}
                <strong className="font-semibold text-ink">{f.nome}</strong>
                {t('dashboard.uso.selettoreIntroFine')}
              </p>

              <div
                className="mt-4 grid grid-cols-[76px_repeat(3,minmax(0,1fr))] items-center gap-1.5 sm:grid-cols-[110px_repeat(3,minmax(0,1fr))]"
                role="group"
                aria-label={t('dashboard.uso.selettoreAria')}
              >
                <span aria-hidden="true" />
                {CLIMI_SPRUZZI.map((cl) => (
                  <span
                    key={cl.value}
                    className={cn(
                      'rounded-lg px-1 pb-1 text-center text-[11px] font-semibold uppercase tracking-[0.1em]',
                      clima === cl.value ? 'text-brass' : 'text-muted',
                    )}
                  >
                    {tl(cl.label)}
                  </span>
                ))}
                {CONTESTI_SPRUZZI.map((co) => (
                  <div key={co.value} className="contents">
                    <span
                      className={cn(
                        'pe-1 text-[11px] font-semibold leading-tight sm:text-xs',
                        contesto === co.value ? 'text-brass' : 'text-ink/80',
                      )}
                    >
                      {tl(co.label)}
                    </span>
                    {CLIMI_SPRUZZI.map((cl) => {
                      const attivo = contesto === co.value && clima === cl.value;
                      const valore = f.guida_uso.spruzzi[`${co.value}_${cl.value}`] ?? '2';
                      return (
                        <button
                          key={cl.value}
                          type="button"
                          aria-pressed={attivo}
                          aria-label={t('dashboard.uso.cellaAria', {
                            contesto: tl(co.label),
                            clima: tl(cl.label),
                            valore,
                          })}
                          onClick={() => {
                            setContesto(co.value);
                            setClima(cl.value);
                          }}
                          className={cn(
                            'rounded-xl border px-2 py-2.5 text-center text-sm font-semibold tabular-nums transition-all duration-150',
                            attivo
                              ? 'border-ink bg-ink text-paper shadow-soft'
                              : 'border-line bg-raised/70 text-ink hover:border-brass/60 hover:bg-brass/10',
                          )}
                        >
                          {valore.replace('-', '–')}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-muted">{t('dashboard.uso.valoriNota')}</p>

              {/* Risultato */}
              <div className="mt-5 rounded-3xl border border-brass/30 bg-brass/10 p-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="eyebrow">{t('dashboard.uso.laTuaDose')}</p>
                    <p className="mt-1 font-display text-4xl font-medium leading-none text-ink">
                      {piano.valore.replace('-', '–')}{' '}
                      <span className="text-lg font-normal text-muted">
                        {t('dashboard.uso.spruzzi', { n: piano.max })}
                      </span>
                    </p>
                    <p className="mt-1.5 text-xs text-muted">
                      {t('dashboard.uso.contestoClima', { contesto: etichettaContesto, clima: etichettaClima })}
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">{t('dashboard.uso.doveApplicarlo')}</p>
                    <div className="mt-1.5 flex max-w-xs flex-wrap justify-end gap-1.5">
                      {puntiConsigliati.map((p) => (
                        <span
                          key={p}
                          className="rounded-full border border-brass/30 bg-raised/80 px-2.5 py-1 text-[11px] font-medium text-ink"
                        >
                          {tl(PUNTI_CORPO[p].label)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <ul className="mt-4 space-y-2 border-t border-brass/20 pt-4">
                  {piano.consigli.map((c) => (
                    <li key={c} className="flex items-start gap-2 text-[13px] leading-relaxed text-ink/85">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass" aria-hidden="true" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Dove NON metterlo + tessuti */}
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-3xl border border-wine/25 bg-wine/5 p-5">
                  <h3 className="flex items-center gap-2 font-display text-xl font-medium text-ink">
                    <Info className="h-5 w-5 text-wine" aria-hidden="true" />
                    {t('dashboard.uso.doveNonMetterlo')}
                  </h3>
                  <ul className="mt-3.5 space-y-2.5">
                    {f.guida_uso.dove_non_metterlo.map((voce) => (
                      <li key={voce} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-ink/85">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-wine" aria-hidden="true" />
                        <span>{tl(voce)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-3xl border border-line bg-raised/50 p-5">
                  <h3 className="flex items-center gap-2 font-display text-xl font-medium text-ink">
                    <Shirt className="h-5 w-5 text-sage" aria-hidden="true" />
                    {t('dashboard.uso.tessutiTitolo')}
                  </h3>
                  <p className="mt-3.5 text-[13px] leading-relaxed text-ink/85">{tl(f.guida_uso.note_tessuti)}</p>
                  <ul className="mt-4 space-y-2.5 border-t border-line/70 pt-4 text-[13px] leading-relaxed text-ink/85">
                    <li className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" aria-hidden="true" />
                      <span>
                        <strong className="font-semibold text-ink">{t('dashboard.uso.distanzaTitolo')}</strong>{' '}
                        {t('dashboard.uso.distanzaTesto')}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" aria-hidden="true" />
                      <span>
                        <strong className="font-semibold text-ink">{t('dashboard.uso.capelliTitolo')}</strong>{' '}
                        {t('dashboard.uso.capelliTesto')}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ABBINAMENTI E ALTERNATIVE */}
        <section className="card p-5 sm:p-7" aria-labelledby="titolo-abbinamenti">
          <SectionHeading
            id="titolo-abbinamenti"
            eyebrow={t('dashboard.abbinamenti.eyebrow')}
            titolo={t('dashboard.abbinamenti.titolo')}
            sottotitolo={t('dashboard.abbinamenti.sottotitolo')}
          />

          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
            <div className="rounded-3xl border border-line bg-raised/50 p-5">
              <h3 className="font-display text-xl font-medium text-ink">{t('dashboard.abbinamenti.stiliTitolo')}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">{t('dashboard.abbinamenti.stiliDescrizione')}</p>
              <ul className="mt-3.5 flex flex-wrap gap-2">
                {f.abbinamenti.stili_outfit.map((stile) => (
                  <li
                    key={stile}
                    className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink"
                  >
                    {tl(stile)}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-line bg-raised/50 p-5">
              <h3 className="font-display text-xl font-medium text-ink">{t('dashboard.abbinamenti.layeringTitolo')}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">{t('dashboard.abbinamenti.layeringDescrizione')}</p>
              <ul className="mt-3.5 flex flex-wrap gap-2">
                {f.abbinamenti.note_layering.map((nota) => (
                  <li
                    key={nota}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brass/30 bg-brass/10 px-3 py-1.5 text-xs font-medium text-ink"
                  >
                    <Sparkles className="h-3 w-3 text-brass" aria-hidden="true" />
                    {tl(nota)}
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-line/70 pt-3.5 text-xs leading-relaxed text-muted">
                <strong className="font-semibold text-ink">{t('dashboard.abbinamenti.regolaOroTitolo')}</strong>{' '}
                {t('dashboard.abbinamenti.regolaOroTesto')}
              </p>
            </div>
          </div>

          <div className="mt-8">
            <h3 className="font-display text-xl font-medium text-ink">{t('dashboard.abbinamenti.alternativeTitolo')}</h3>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted">
              {t('dashboard.abbinamenti.alternativeIntro', { nome: f.nome })}
            </p>
            {alternative.length ? (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {alternative.map((alt, i) => (
                  <div key={alt.id} className="flex flex-col gap-2.5">
                    <span
                      className={cn(
                        'badge w-fit border border-line',
                        COLORI_LABEL_ALTERNATIVA[i % COLORI_LABEL_ALTERNATIVA.length],
                      )}
                    >
                      {i < ETICHETTE_ALTERNATIVE.length
                        ? tl(ETICHETTE_ALTERNATIVE[i]!)
                        : t('dashboard.abbinamenti.alternativa')}
                    </span>
                    <FragranceCard fragranza={alt} className="flex-1" />
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-2xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
                {t('dashboard.abbinamenti.nessunaAlternativa')}
              </p>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-line bg-raised/60 px-5 py-4">
            <p className="text-sm text-muted">{t('dashboard.abbinamenti.ctaTesto')}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={onConfronto} className="btn-outline">
                <GitCompare className="h-4 w-4" aria-hidden="true" />
                {inConfronto ? t('dashboard.azioni.rimuoviConfronto') : t('dashboard.azioni.aggiungiConfronto')}
              </button>
              <a href="#/confronta" className="btn-primary">
                {t('dashboard.abbinamenti.apriConfronto')}
                <ArrowUpRight className="h-4 w-4 rtl:rotate-90" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
