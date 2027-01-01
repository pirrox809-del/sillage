import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bookmark,
  Download,
  Heart,
  Library,
  Package,
  Plus,
  Trash2,
  Upload,
  Wallet,
} from 'lucide-react';
import type { Fragrance } from '../types/fragrance';
import { useApp } from '../store/AppStore';
import { buildPath, navigate, useRoute } from '../lib/router';
import { badgeConcentrazione, linkProfilo, prezzoPartenza, prezzoPieno } from '../lib/fragrance';
import {
  DISCLAIMER_PREZZI,
  FAMIGLIE,
  FAMIGLIE_INFO,
  FASCE_ORDER,
  OCCASIONI,
  STAGIONI,
} from '../data/metadati';
import { modelloCSV, scaricaFile } from '../lib/importer';
import { cn, formatEuro } from '../lib/utils';
import { useI18n, type Chiave } from '../i18n';
import { BottleImage } from '../components/BottleImage';
import { FragranceCard } from '../components/FragranceCard';
import { ImportModal } from '../components/ImportModal';
import { ScontrinoWishlist } from '../components/ScontrinoWishlist';
import { EmptyState } from '../components/ui';
import { FiligranaOro } from '../components/Ornamenti';

type Tab = 'tutti' | 'preferiti' | 'posseduti' | 'wishlist' | 'strumenti';

const TAB_PRINCIPALI: { id: Exclude<Tab, 'strumenti'>; chiave: Chiave }[] = [
  { id: 'tutti', chiave: 'coll.tabTutti' },
  { id: 'preferiti', chiave: 'coll.tabPreferiti' },
  { id: 'posseduti', chiave: 'coll.tabPosseduti' },
  { id: 'wishlist', chiave: 'coll.tabWishlist' },
];

function leggiTab(valore: string | null): Tab {
  if (
    valore === 'tutti' ||
    valore === 'preferiti' ||
    valore === 'posseduti' ||
    valore === 'wishlist' ||
    valore === 'strumenti'
  ) {
    return valore;
  }
  return 'tutti';
}

/* ------------------------------------------------------------------ */
/* Barra di copertura                                                  */
/* ------------------------------------------------------------------ */

function BarraCopertura({
  label,
  count,
  totale,
  colore,
  pallino,
}: {
  label: string;
  count: number;
  totale: number;
  colore?: string;
  pallino?: string;
}) {
  const { t } = useI18n();
  const pct = totale > 0 ? Math.round((count / totale) * 100) : 0;
  return (
    <li>
      <div className="mb-1 flex items-baseline justify-between gap-2 text-[12.5px]">
        <span className="flex min-w-0 items-center gap-1.5 text-ink/85">
          {pallino ? (
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: pallino }}
              aria-hidden="true"
            />
          ) : null}
          <span className="truncate">{label}</span>
        </span>
        <span className="shrink-0 text-[11px] tabular-nums text-muted">
          {count}/{totale}
        </span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-line/70"
        role="img"
        aria-label={t('coll.barraAria', { label, count, totale, pct })}
      >
        <div
          className={cn('h-full rounded-full transition-all duration-700', colore ?? 'bg-brass')}
          style={{ width: `${pct}%` }}
        />
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Pagina                                                              */
/* ------------------------------------------------------------------ */

export function Collezione() {
  const { t, tl } = useI18n();
  const route = useRoute();
  const tab = leggiTab(route.query.get('tab'));

  const {
    catalogo,
    preferiti,
    collezione,
    custom,
    checklist,
    confronto,
    rimuoviCustom,
    notify,
  } = useApp();
  const [importAperto, setImportAperto] = useState(false);
  const chiudiImport = useCallback(() => setImportAperto(false), []);

  useEffect(() => {
    document.title = t('coll.titoloDocumento');
  }, [t]);

  const perId = useMemo(() => new Map(catalogo.map((f) => [f.id, f])), [catalogo]);

  const listaPreferiti = useMemo(
    () => preferiti.map((id) => perId.get(id)).filter((f): f is Fragrance => Boolean(f)),
    [preferiti, perId],
  );
  const posseduti = useMemo(() => catalogo.filter((f) => collezione[f.id] === 'posseduto'), [catalogo, collezione]);
  const wishlist = useMemo(() => catalogo.filter((f) => collezione[f.id] === 'wishlist'), [catalogo, collezione]);
  const tutti = useMemo(
    () => catalogo.filter((f) => preferiti.includes(f.id) || Boolean(collezione[f.id])),
    [catalogo, preferiti, collezione],
  );

  const valori = useMemo(() => {
    const valorePosseduti = posseduti.reduce((tot, f) => tot + prezzoPieno(f), 0);
    const budgetWishlist = wishlist.reduce((tot, f) => tot + prezzoPartenza(f), 0);
    return { valorePosseduti, budgetWishlist };
  }, [posseduti, wishlist]);

  const copertura = useMemo(() => {
    const perFamiglia = FAMIGLIE.map((fam) => ({
      label: fam,
      count: posseduti.filter((f) => f.famiglia_principale === fam).length,
      colore: FAMIGLIE_INFO[fam].colore,
    }));
    const perStagione = STAGIONI.map((s) => ({
      label: s.label,
      count: posseduti.filter((f) => f.stagioni[s.value] >= 60).length,
    }));
    const perOccasione = OCCASIONI.map((o) => ({
      label: o,
      count: posseduti.filter((f) => (f.occasioni as string[]).includes(o)).length,
    }));
    const perFascia = FASCE_ORDER.map((fa) => ({
      label: fa,
      count: posseduti.filter((f) => f.fascia_prezzo === fa).length,
    }));
    const famiglieScoperte = perFamiglia.filter((x) => x.count === 0).map((x) => x.label);
    return { perFamiglia, perStagione, perOccasione, perFascia, famiglieScoperte };
  }, [posseduti]);

  const cambiaTab = (nuovo: Tab) => {
    navigate(buildPath('/collezione', nuovo === 'tutti' ? undefined : { tab: nuovo }), {
      replace: true,
      keepScroll: true,
    });
  };

  const scaricaModello = () => {
    scaricaFile('sillage-modello-import.csv', modelloCSV(), 'text/csv');
    notify(t('coll.toastModelloScaricato'));
  };

  const esportaDati = () => {
    const dati = {
      esportato_il: new Date().toISOString(),
      preferiti,
      collezione,
      confronto,
      checklist: Object.fromEntries(Object.entries(checklist).filter(([, v]) => v)),
      profumi_importati: custom,
    };
    scaricaFile('sillage-dati-personali.json', JSON.stringify(dati, null, 2), 'application/json');
    notify(t('coll.toastBackupScaricato'));
  };

  const esportaImportati = () => {
    scaricaFile('sillage-profumi-importati.json', JSON.stringify(custom, null, 2), 'application/json');
    notify(t('coll.toastImportatiEsportati'));
  };

  const contenuti: Record<Exclude<Tab, 'strumenti'>, Fragrance[]> = {
    tutti,
    preferiti: listaPreferiti,
    posseduti,
    wishlist,
  };
  const listaAttiva = tab === 'strumenti' ? [] : contenuti[tab];

  const conti: Record<Exclude<Tab, 'strumenti'>, number> = {
    tutti: tutti.length,
    preferiti: listaPreferiti.length,
    posseduti: posseduti.length,
    wishlist: wishlist.length,
  };

  const mostraCopertura = (tab === 'tutti' || tab === 'posseduti') && posseduti.length > 0;

  const statoVuoto = (): { titolo: string; testo: string } => {
    switch (tab) {
      case 'preferiti':
        return {
          titolo: t('coll.vuotoPreferitiTitolo'),
          testo: t('coll.vuotoPreferitiTesto'),
        };
      case 'posseduti':
        return {
          titolo: t('coll.vuotoPossedutiTitolo'),
          testo: t('coll.vuotoPossedutiTesto'),
        };
      case 'wishlist':
        return {
          titolo: t('coll.vuotoWishlistTitolo'),
          testo: t('coll.vuotoWishlistTesto'),
        };
      default:
        return {
          titolo: t('coll.vuotoTuttiTitolo'),
          testo: t('coll.vuotoTuttiTesto'),
        };
    }
  };

  return (
    <div className="pb-16">
      {/* HERO */}
      <section className="wrap pt-8 md:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl animate-fade-up">
            <p className="eyebrow">{t('coll.eyebrow')}</p>
            <h1 className="mt-3 font-display text-[2.6rem] font-medium leading-[1.03] tracking-tight text-ink sm:text-5xl">
              {t('coll.titoloPrima')} <em className="italic text-gilded">{t('coll.titoloEnfasi')}</em>
            </h1>
            <FiligranaOro className="mt-4" />
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
              {t('coll.intro')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary" onClick={() => setImportAperto(true)}>
              <Upload className="h-4 w-4" aria-hidden="true" /> {t('coll.importaProfumi')}
            </button>
            <a href="#/catalogo" className="btn-outline">
              {t('coll.vaiCatalogo')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* STATISTICHE */}
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card flex items-center gap-4 p-4 sm:p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sage/15 text-sage">
              <Package className="h-[19px] w-[19px]" aria-hidden="true" />
            </span>
            <dl className="min-w-0">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{t('coll.statPosseduti')}</dt>
              <dd className="text-gilded mt-0.5 font-display text-3xl font-medium leading-none">{posseduti.length}</dd>
            </dl>
          </div>
          <div className="card flex items-center gap-4 p-4 sm:p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brass/15 text-brass">
              <Bookmark className="h-[19px] w-[19px]" aria-hidden="true" />
            </span>
            <dl className="min-w-0">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{t('coll.statWishlist')}</dt>
              <dd className="text-gilded mt-0.5 font-display text-3xl font-medium leading-none">{wishlist.length}</dd>
            </dl>
          </div>
          <div className="card flex items-center gap-4 p-4 sm:p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-wine/10 text-wine">
              <Heart className="h-[19px] w-[19px]" aria-hidden="true" />
            </span>
            <dl className="min-w-0">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{t('coll.statPreferiti')}</dt>
              <dd className="text-gilded mt-0.5 font-display text-3xl font-medium leading-none">{listaPreferiti.length}</dd>
            </dl>
          </div>
          <div className="card flex items-center gap-4 p-4 sm:p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber/15 text-amber">
              <Wallet className="h-[19px] w-[19px]" aria-hidden="true" />
            </span>
            <dl className="min-w-0">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{t('coll.statValore')}</dt>
              <dd className="text-gilded mt-0.5 font-display text-3xl font-medium leading-none">
                {formatEuro(valori.valorePosseduti)}
              </dd>
            </dl>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          {wishlist.length > 0 ? (
            <>
              {t('coll.budgetPrima')}{' '}
              <strong className="font-semibold text-ink">{formatEuro(valori.budgetWishlist)}</strong>{' '}
              {t('coll.budgetDopo')}{' '}
            </>
          ) : null}
          {tl(DISCLAIMER_PREZZI)}
        </p>
      </section>

      {/* TAB */}
      <div className="wrap mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line">
          <nav className="no-scrollbar -mb-px flex gap-1 overflow-x-auto" aria-label={t('coll.sezioniAria')}>
            {TAB_PRINCIPALI.map((voce) => {
              const attivo = tab === voce.id;
              const n = conti[voce.id];
              return (
                <button
                  key={voce.id}
                  type="button"
                  onClick={() => cambiaTab(voce.id)}
                  aria-current={attivo ? 'true' : undefined}
                  className={cn(
                    'inline-flex shrink-0 items-center gap-2 rounded-t-2xl border-b-2 px-4 py-3 text-sm font-medium transition-colors',
                    attivo
                      ? 'border-brass text-ink'
                      : 'border-transparent text-muted hover:bg-ink/5 hover:text-ink',
                  )}
                >
                  {t(voce.chiave)}
                  <span
                    className={cn(
                      'inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10.5px] font-semibold tabular-nums',
                      attivo ? 'bg-brass text-white dark:text-[#1c1813]' : 'bg-ink/5 text-muted',
                    )}
                  >
                    {n}
                  </span>
                </button>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={() => cambiaTab('strumenti')}
            aria-current={tab === 'strumenti' ? 'true' : undefined}
            className={cn(
              '-mb-px inline-flex shrink-0 items-center gap-2 rounded-t-2xl border-b-2 px-4 py-3 text-sm font-medium transition-colors',
              tab === 'strumenti'
                ? 'border-brass text-ink'
                : 'border-transparent text-muted hover:bg-ink/5 hover:text-ink',
            )}
          >
            <Upload className="h-4 w-4" aria-hidden="true" /> {t('coll.tabStrumenti')}
            {custom.length > 0 ? (
              <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sage/15 px-1 text-[10.5px] font-semibold tabular-nums text-sage">
                {custom.length}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      <div className="wrap mt-7" id="pannello-collezione" role="region" aria-label={t('coll.contenutiAria')}>
        {/* ------------------------- STRUMENTI ------------------------- */}
        {tab === 'strumenti' ? (
          <div className="animate-fade-in space-y-6">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <article className="card flex flex-col p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brass/10 text-brass">
                    <Upload className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-2xl font-medium text-ink">{t('coll.importaProfumi')}</h2>
                    <p className="text-xs text-muted">{t('coll.importaProfumiSotto')}</p>
                  </div>
                </div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-muted">
                  {t('coll.importaDescPrima')}{' '}
                  <span className="badge bg-sage/15 text-sage">{t('coll.badgeImportato')}</span>{' '}
                  {t('coll.importaDescDopo')}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button type="button" className="btn-brass" onClick={() => setImportAperto(true)}>
                    <Upload className="h-4 w-4" aria-hidden="true" /> {t('coll.apriImportazione')}
                  </button>
                  <button type="button" className="btn-outline" onClick={scaricaModello}>
                    <Download className="h-4 w-4" aria-hidden="true" /> {t('coll.scaricaModelloCsv')}
                  </button>
                </div>
              </article>

              <article className="card flex flex-col p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sage/15 text-sage">
                    <Download className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-2xl font-medium text-ink">{t('coll.esportaTitolo')}</h2>
                    <p className="text-xs text-muted">{t('coll.esportaSotto')}</p>
                  </div>
                </div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-muted">
                  {t('coll.esportaDesc')}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button type="button" className="btn-primary" onClick={esportaDati}>
                    <Download className="h-4 w-4" aria-hidden="true" /> {t('coll.esportaDati')}
                  </button>
                  {custom.length > 0 ? (
                    <button type="button" className="btn-outline" onClick={esportaImportati}>
                      <Download className="h-4 w-4" aria-hidden="true" />{' '}
                      {t('coll.esportaImportati', { n: custom.length })}
                    </button>
                  ) : null}
                </div>
              </article>
            </div>

            <article className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 font-display text-2xl font-medium text-ink">
                    <Plus className="h-5 w-5 text-sage" aria-hidden="true" /> {t('coll.profumiImportati')}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    {custom.length > 0 ? t('coll.gestisciImportati') : t('coll.nessunImportato')}
                  </p>
                </div>
                <span className="badge bg-sage/15 text-sage">{custom.length}</span>
              </div>

              {custom.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-dashed border-line px-4 py-7 text-center text-sm text-muted">
                  {t('coll.importatiVuoto')}
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-line/70">
                  {custom.map((f) => (
                    <li key={f.id} className="flex flex-wrap items-center gap-3 py-3">
                      <span className="block w-11 shrink-0 overflow-hidden rounded-xl">
                        <BottleImage fragranza={f} compatta className="!rounded-xl" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{f.nome}</p>
                        <p className="truncate text-xs text-muted">
                          {f.brand} · {tl(f.famiglia_principale)} · {badgeConcentrazione(f)} ·{' '}
                          {formatEuro(prezzoPartenza(f))}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <a href={linkProfilo(f)} className="btn-outline !px-3 !py-1.5 !text-xs">
                          {t('coll.scheda')} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          className="icon-btn icon-btn-wine !h-8 !w-8"
                          onClick={() => {
                            rimuoviCustom(f.id);
                            notify(t('coll.rimossoImportato', { nome: f.nome }));
                          }}
                          aria-label={t('coll.rimuoviImportatoAria', { nome: f.nome })}
                          title={t('coll.rimuoviImportatoTitolo')}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="card p-5 text-xs leading-relaxed text-muted sm:p-6">
              <h2 className="font-display text-xl font-medium text-ink">{t('coll.datiTitolo')}</h2>
              <p className="mt-2 max-w-3xl">
                {t('coll.datiDescPrima')} <code className="rounded bg-ink/5 px-1">localStorage</code>{' '}
                {t('coll.datiDescDopo')}
              </p>
              <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {[
                  { chiave: 'sillage.preferiti', descrizione: t('coll.datiVocePreferiti') },
                  { chiave: 'sillage.collezione', descrizione: t('coll.datiVoceCollezione') },
                  { chiave: 'sillage.confronto', descrizione: t('coll.datiVoceConfronto') },
                  { chiave: 'sillage.catalogo-custom', descrizione: t('coll.datiVoceCustom') },
                  { chiave: 'sillage.checklist-autenticita', descrizione: t('coll.datiVoceChecklist') },
                  { chiave: 'sillage.ultima-ricerca-catalogo', descrizione: t('coll.datiVoceUltimaRicerca') },
                ].map((riga) => (
                  <li key={riga.chiave} className="flex items-center gap-2">
                    <span className="h-1 w-1 shrink-0 rounded-full bg-brass" aria-hidden="true" />
                    <code className="text-[11px] text-ink/75">
                      {riga.chiave} — {riga.descrizione}
                    </code>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        ) : (
          <div className="animate-fade-in">
            {/* ---------------------- COPERTURA ---------------------- */}
            {mostraCopertura ? (
              <section
                className="mb-8 rounded-3xl border border-line bg-surface p-5 sm:p-6"
                aria-label={t('coll.coperturaAria')}
              >
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="max-w-2xl">
                    <p className="eyebrow">{t('coll.coperturaEyebrow')}</p>
                    <h2 className="mt-1 font-display text-2xl font-medium text-ink">
                      {t('coll.coperturaTitolo')}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {t('coll.coperturaDesc')}
                    </p>
                  </div>
                  <span className="badge bg-sage/15 text-sage">
                    {t('coll.coperturaBadge', { n: posseduti.length })}
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-3">
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                      <BarChart3 className="h-3.5 w-3.5 text-brass" aria-hidden="true" /> {t('coll.famiglieOlfattive')}
                    </h3>
                    <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2 xl:grid-cols-2">
                      {copertura.perFamiglia.map((x) => (
                        <BarraCopertura
                          key={x.label}
                          label={tl(x.label)}
                          count={x.count}
                          totale={posseduti.length}
                          pallino={x.colore}
                        />
                      ))}
                    </ul>
                    {copertura.famiglieScoperte.length > 0 ? (
                      <p className="mt-4 rounded-2xl bg-raised/70 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-muted">
                        <strong className="font-semibold text-ink">{t('coll.famiglieScoperteTitolo')}</strong>{' '}
                        {t('coll.famiglieScoperteElenco', {
                          elenco: copertura.famiglieScoperte.map((fam) => tl(fam)).join(', '),
                        })}
                      </p>
                    ) : (
                      <p className="mt-4 rounded-2xl bg-sage/10 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-ink/80">
                        {t('coll.coperturaCompleta')}
                      </p>
                    )}
                  </div>
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                      <BarChart3 className="h-3.5 w-3.5 text-brass" aria-hidden="true" /> {t('coll.occasioni')}
                    </h3>
                    <ul className="space-y-2.5">
                      {copertura.perOccasione.map((x) => (
                        <BarraCopertura
                          key={x.label}
                          label={tl(x.label)}
                          count={x.count}
                          totale={posseduti.length}
                        />
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-7">
                    <div>
                      <h3 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                        <BarChart3 className="h-3.5 w-3.5 text-brass" aria-hidden="true" /> {t('coll.stagioni')}
                      </h3>
                      <ul className="space-y-2.5">
                        {copertura.perStagione.map((x) => (
                          <BarraCopertura
                            key={x.label}
                            label={tl(x.label)}
                            count={x.count}
                            totale={posseduti.length}
                            colore="bg-sage"
                          />
                        ))}
                      </ul>
                      <p className="mt-3 text-[11px] leading-relaxed text-muted">
                        {t('coll.stagioniNota')}
                      </p>
                    </div>
                    <div>
                      <h3 className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                        <BarChart3 className="h-3.5 w-3.5 text-brass" aria-hidden="true" /> {t('coll.fascePrezzo')}
                      </h3>
                      <ul className="space-y-2.5">
                        {copertura.perFascia.map((x) => (
                          <BarraCopertura
                            key={x.label}
                            label={tl(x.label)}
                            count={x.count}
                            totale={posseduti.length}
                            colore={
                              x.label === 'Lusso'
                                ? 'bg-ink'
                                : x.label === 'Designer'
                                  ? 'bg-brass'
                                  : x.label === 'Medio'
                                    ? 'bg-sage'
                                    : 'bg-amber'
                            }
                          />
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </section>
            ) : null}

            {/* ---------------------- SCONTRINO WISHLIST ---------------------- */}
            {tab === 'wishlist' && wishlist.length > 0 ? (
              <div className="mb-8">
                <ScontrinoWishlist wishlist={wishlist} />
              </div>
            ) : null}

            {/* ---------------------- LISTA ---------------------- */}
            {listaAttiva.length === 0 ? (
              (() => {
                const vuoto = statoVuoto();
                return (
                  <EmptyState
                    icona={
                      tab === 'preferiti' ? (
                        <Heart className="h-6 w-6" aria-hidden="true" />
                      ) : tab === 'wishlist' ? (
                        <Bookmark className="h-6 w-6" aria-hidden="true" />
                      ) : tab === 'posseduti' ? (
                        <Package className="h-6 w-6" aria-hidden="true" />
                      ) : (
                        <Library className="h-6 w-6" aria-hidden="true" />
                      )
                    }
                    titolo={vuoto.titolo}
                    testo={vuoto.testo}
                    azione={
                      <div className="flex flex-wrap justify-center gap-2">
                        <a href="#/catalogo" className="btn-brass">
                          Sfoglia il catalogo <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                        {tab === 'tutti' ? (
                          <button type="button" className="btn-outline" onClick={() => setImportAperto(true)}>
                            <Upload className="h-4 w-4" aria-hidden="true" /> Importa profumi
                          </button>
                        ) : null}
                      </div>
                    }
                  />
                );
              })()
            ) : (
              <>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-muted">
                    {t('coll.elencoUnita', { n: listaAttiva.length })}
                  </p>
                  <p className="text-xs text-muted">{t('coll.salvataggioAutomatico')}</p>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {listaAttiva.map((f) => (
                    <FragranceCard key={f.id} fragranza={f} azioniCollezione={tab !== 'preferiti'} />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <ImportModal open={importAperto} onClose={chiudiImport} />
    </div>
  );
}
