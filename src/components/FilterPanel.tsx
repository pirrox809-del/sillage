import { useMemo, useState, type ReactNode } from 'react';
import { Check, ChevronDown, RotateCcw, X } from 'lucide-react';
import type {
  Concentrazione,
  Famiglia,
  FasciaPrezzo,
  Fragrance,
  Genere,
  Occasione,
  Scia,
  StagioneFiltro,
  TipoBrand,
} from '../types/fragrance';
import {
  CONCENTRAZIONI,
  FAMIGLIE,
  FAMIGLIE_INFO,
  FASCE,
  GENERI,
  LONGEVITA_FASCE,
  OCCASIONI,
  SCIE,
  STAGIONI_FILTRO,
  TIPI_BRAND,
} from '../data/metadati';
import type { CatalogFilters, LimitiCatalogo } from '../lib/filters';
import {
  adattoStagione,
  etichettaNota,
  fasciaLongevita,
  vocabolarioNote,
} from '../lib/fragrance';
import { letteraBrand, listaBrand, listaProfumieri, listaSottofamiglie } from '../lib/filters';
import { cn, confrontaTesti, formatEuro, formatNumero, normalizza } from '../lib/utils';
import { useI18n } from '../i18n';

interface Props {
  filtri: CatalogFilters;
  limiti: LimitiCatalogo;
  catalogo: Fragrance[];
  onChange: (patch: Partial<CatalogFilters>) => void;
  onReset: () => void;
  /** Prefisso univoco per gli id degli input (sidebar e drawer mobile) */
  idPrefix: string;
}

function toggle<T>(lista: T[], valore: T): T[] {
  return lista.includes(valore) ? lista.filter((v) => v !== valore) : [...lista, valore];
}

function Sezione({
  titolo,
  conteggio = 0,
  aperta = false,
  children,
}: {
  titolo: string;
  conteggio?: number;
  aperta?: boolean;
  children: ReactNode;
}) {
  return (
    <details open={aperta} className="group border-b border-line/70 py-3 first:border-t">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg py-0.5 text-sm font-semibold text-ink outline-none transition-colors hover:text-brass [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          {titolo}
          {conteggio > 0 ? (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brass px-1.5 text-[10px] font-semibold leading-none text-white tabular-nums dark:text-[#1c1813]">
              {conteggio}
            </span>
          ) : null}
        </span>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}

function ChipToggle({
  attivo,
  onClick,
  children,
  pallino,
}: {
  attivo: boolean;
  onClick: () => void;
  children: ReactNode;
  pallino?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={attivo}
      className={cn('chip-button !py-2 text-start', attivo && 'chip-active')}
    >
      {pallino ? (
        <span
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: attivo ? 'currentColor' : pallino }}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </button>
  );
}

export function FilterPanel({ filtri, limiti, catalogo, onChange, onReset }: Props) {
  const { t, tl } = useI18n();
  const [ricercaBrand, setRicercaBrand] = useState('');
  const [lettera, setLettera] = useState<string>('tutte');
  const [modalitaNota, setModalitaNota] = useState<'incluse' | 'escluse'>('incluse');
  const [ricercaNota, setRicercaNota] = useState('');
  const [ricercaNaso, setRicercaNaso] = useState('');

  const dati = useMemo(() => {
    const famiglie = new Map<string, number>();
    const fasce = new Map<string, number>();
    const concentrazioni = new Map<string, number>();
    const tipi = new Map<string, number>();
    const stagioni = new Map<string, number>();
    const occasioni = new Map<string, number>();
    const generi = new Map<string, number>();
    const longevita = new Map<string, number>();
    const scie = new Map<string, number>();
    const subFamiglie = new Map<string, Set<string>>();
    for (const p of catalogo) {
      famiglie.set(p.famiglia_principale, (famiglie.get(p.famiglia_principale) ?? 0) + 1);
      fasce.set(p.fascia_prezzo, (fasce.get(p.fascia_prezzo) ?? 0) + 1);
      concentrazioni.set(p.concentrazione, (concentrazioni.get(p.concentrazione) ?? 0) + 1);
      tipi.set(p.tipo_brand, (tipi.get(p.tipo_brand) ?? 0) + 1);
      for (const o of p.occasioni) occasioni.set(o, (occasioni.get(o) ?? 0) + 1);
      generi.set(p.genere_percepito, (generi.get(p.genere_percepito) ?? 0) + 1);
      const fl = fasciaLongevita(p.metriche.punteggio_longevita);
      longevita.set(fl, (longevita.get(fl) ?? 0) + 1);
      scie.set(p.metriche.scia, (scie.get(p.metriche.scia) ?? 0) + 1);
      for (const s of STAGIONI_FILTRO) {
        if (adattoStagione(p, s.value)) stagioni.set(s.value, (stagioni.get(s.value) ?? 0) + 1);
      }
      const set = subFamiglie.get(p.sottofamiglia) ?? new Set<string>();
      set.add(p.famiglia_principale);
      subFamiglie.set(p.sottofamiglia, set);
    }
    return { famiglie, fasce, concentrazioni, tipi, stagioni, occasioni, generi, longevita, scie, subFamiglie };
  }, [catalogo]);

  const brands = useMemo(() => listaBrand(catalogo), [catalogo]);
  const profumieri = useMemo(() => listaProfumieri(catalogo), [catalogo]);
  const sottofamiglie = useMemo(() => listaSottofamiglie(catalogo), [catalogo]);
  const note = useMemo(() => vocabolarioNote(catalogo), [catalogo]);

  const brandsFiltrati = useMemo(() => {
    const q = normalizza(ricercaBrand);
    return brands.filter((b) => {
      if (lettera !== 'tutte' && letteraBrand(b.brand) !== lettera) return false;
      if (filtri.tipoBrand.length && !b.tipi.some((tipo) => filtri.tipoBrand.includes(tipo))) return false;
      if (q && !normalizza(b.brand).includes(q)) return false;
      return true;
    });
  }, [brands, ricercaBrand, lettera, filtri.tipoBrand]);

  const brandsPerLettera = useMemo(() => {
    const mappa = new Map<string, typeof brandsFiltrati>();
    for (const b of brandsFiltrati) {
      const l = letteraBrand(b.brand);
      const lista = mappa.get(l) ?? [];
      lista.push(b);
      mappa.set(l, lista);
    }
    return Array.from(mappa.entries());
  }, [brandsFiltrati]);

  const lettereDisponibili = useMemo(() => {
    const set = new Set(brands.map((b) => letteraBrand(b.brand)));
    return Array.from(set).sort((a, b) => confrontaTesti(a, b));
  }, [brands]);

  const sottofamiglieVisibili = useMemo(() => {
    const attive = filtri.famiglie;
    return sottofamiglie.filter((s) => {
      if (!attive.length) return true;
      const fam = dati.subFamiglie.get(s.value);
      return fam ? attive.some((a) => fam.has(a)) : false;
    });
  }, [sottofamiglie, filtri.famiglie, dati.subFamiglie]);

  const noteVisibili = useMemo(() => {
    const q = normalizza(ricercaNota);
    return note.filter(
      (n) =>
        !q ||
        normalizza(n.label).includes(q) ||
        normalizza(tl(n.label)).includes(q) ||
        normalizza(n.id).includes(q),
    );
  }, [note, ricercaNota, tl]);

  const profumieriVisibili = useMemo(() => {
    const q = normalizza(ricercaNaso);
    return profumieri.filter(
      (p) => !q || normalizza(p.value).includes(q) || normalizza(tl(p.value)).includes(q),
    );
  }, [profumieri, ricercaNaso, tl]);

  const listaNoteAttiva = modalitaNota === 'incluse' ? filtri.noteIncluse : filtri.noteEscluse;
  const listaNoteOpposta = modalitaNota === 'incluse' ? filtri.noteEscluse : filtri.noteIncluse;

  const cliccaNota = (id: string) => {
    if (modalitaNota === 'incluse') {
      const gia = filtri.noteIncluse.includes(id);
      onChange({
        noteIncluse: gia ? filtri.noteIncluse.filter((n) => n !== id) : [...filtri.noteIncluse, id],
        noteEscluse: filtri.noteEscluse.filter((n) => n !== id),
      });
    } else {
      const gia = filtri.noteEscluse.includes(id);
      onChange({
        noteEscluse: gia ? filtri.noteEscluse.filter((n) => n !== id) : [...filtri.noteEscluse, id],
        noteIncluse: filtri.noteIncluse.filter((n) => n !== id),
      });
    }
  };

  /* --- Valori effettivi degli slider --- */
  const pMin = filtri.prezzoMin > 0 ? Math.min(filtri.prezzoMin, limiti.prezzoMax) : 0;
  const pMax = filtri.prezzoMax > 0 ? Math.max(filtri.prezzoMax, pMin) : limiti.prezzoMax;
  const eMin = filtri.euroMlMin > 0 ? Math.min(filtri.euroMlMin, limiti.euroMlMax) : 0;
  const eMax = filtri.euroMlMax > 0 ? Math.max(filtri.euroMlMax, eMin) : limiti.euroMlMax;
  const aDa = filtri.annoDa > 0 ? Math.min(filtri.annoDa, limiti.annoMax) : limiti.annoMin;
  const aA = filtri.annoA > 0 ? Math.max(filtri.annoA, aDa) : limiti.annoMax;

  const conteggioFiltri =
    filtri.fascia.length +
    filtri.conc.length +
    filtri.brand.length +
    filtri.tipoBrand.length +
    filtri.famiglie.length +
    filtri.sottofamiglie.length +
    filtri.noteIncluse.length +
    filtri.noteEscluse.length +
    filtri.stagioni.length +
    filtri.occasioni.length +
    filtri.generi.length +
    filtri.longevita.length +
    filtri.scia.length +
    filtri.naso.length +
    (pMin > 0 || pMax < limiti.prezzoMax ? 1 : 0) +
    (eMin > 0 || eMax < limiti.euroMlMax ? 1 : 0) +
    (aDa > limiti.annoMin || aA < limiti.annoMax ? 1 : 0);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-3 px-1 pb-2">
        <div>
          <p className="font-display text-xl font-medium text-ink">{t('filtri.pannello.titolo')}</p>
          <p className="mt-0.5 text-xs text-muted">
            {conteggioFiltri > 0
              ? t('filtri.pannello.attivi', { n: conteggioFiltri })
              : t('filtri.pannello.nessunFiltro')}
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          disabled={conteggioFiltri === 0 && !filtri.q.trim()}
          className="btn-ghost !px-3 !py-2 text-xs text-muted hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          {t('filtri.pannello.azzera')}
        </button>
      </div>

      {/* FAMIGLIA + SOTTOFAMIGLIA */}
      <Sezione titolo={t('filtri.sezione.famiglia')} conteggio={filtri.famiglie.length + filtri.sottofamiglie.length} aperta>
        <div className="flex flex-wrap gap-1.5">
          {FAMIGLIE.map((fam) => (
            <ChipToggle
              key={fam}
              attivo={filtri.famiglie.includes(fam)}
              onClick={() => onChange({ famiglie: toggle<Famiglia>(filtri.famiglie, fam) })}
              pallino={FAMIGLIE_INFO[fam].colore}
            >
              {tl(fam)}
              <span className="ms-1 text-[10px] tabular-nums opacity-60">{dati.famiglie.get(fam) ?? 0}</span>
            </ChipToggle>
          ))}
        </div>
        <p className="mb-1.5 mt-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{t('filtri.sottofamiglia')}</p>
        <div className="max-h-44 space-y-1 overflow-y-auto pe-1">
          {sottofamiglieVisibili.length === 0 ? (
            <p className="text-xs text-muted">{t('filtri.senzaSottofamiglie')}</p>
          ) : (
            sottofamiglieVisibili.map((s) => {
              const attiva = filtri.sottofamiglie.includes(s.value);
              return (
                <button
                  key={s.value}
                  type="button"
                  aria-pressed={attiva}
                  onClick={() =>
                    onChange({
                      sottofamiglie: toggle<string>(filtri.sottofamiglie, s.value),
                    })
                  }
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-start text-xs transition-colors',
                    attiva ? 'bg-ink text-paper' : 'text-ink/85 hover:bg-ink/5',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        'flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border',
                        attiva ? 'border-paper bg-paper text-ink' : 'border-line',
                      )}
                      aria-hidden="true"
                    >
                      {attiva ? <Check className="h-2.5 w-2.5" /> : null}
                    </span>
                    <span className="truncate">{tl(s.value)}</span>
                  </span>
                  <span className="shrink-0 text-[10px] tabular-nums opacity-60">{s.count}</span>
                </button>
              );
            })
          )}
        </div>
      </Sezione>

      {/* FASCIA DI PREZZO */}
      <Sezione titolo={t('filtri.sezione.fascia')} conteggio={filtri.fascia.length} aperta>
        <div className="flex flex-wrap gap-1.5">
          {FASCE.map((f) => (
            <ChipToggle
              key={f.value}
              attivo={filtri.fascia.includes(f.value)}
              onClick={() => onChange({ fascia: toggle<FasciaPrezzo>(filtri.fascia, f.value) })}
            >
              {tl(f.label)}
              <span className="ms-1 text-[10px] tabular-nums opacity-60">{dati.fasce.get(f.value) ?? 0}</span>
            </ChipToggle>
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted">{t('filtri.nota.fasce')}</p>
      </Sezione>

      {/* PREZZO TOTALE */}
      <Sezione
        titolo={t('filtri.sezione.prezzo')}
        conteggio={pMin > 0 || pMax < limiti.prezzoMax ? 1 : 0}
        aperta
      >
        <div className="flex items-center justify-between text-xs font-medium text-ink">
          <span className="tabular-nums">{formatEuro(pMin)}</span>
          <span className="tabular-nums">{formatEuro(pMax)}{pMax >= limiti.prezzoMax ? '+' : ''}</span>
        </div>
        <div className="mt-2 space-y-2.5">
          <label className="block">
            <span className="sr-only">{t('filtri.prezzo.min')}</span>
            <input
              type="range"
              className="range"
              min={0}
              max={limiti.prezzoMax}
              step={5}
              value={pMin}
              onChange={(e) => {
                const v = Math.min(Number(e.target.value), pMax);
                onChange({ prezzoMin: v <= 0 ? 0 : v });
              }}
            />
          </label>
          <label className="block">
            <span className="sr-only">{t('filtri.prezzo.max')}</span>
            <input
              type="range"
              className="range"
              min={0}
              max={limiti.prezzoMax}
              step={5}
              value={pMax}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v <= pMin && v < limiti.prezzoMax) return;
                onChange({ prezzoMax: v >= limiti.prezzoMax ? 0 : v });
              }}
            />
          </label>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted">{t('filtri.nota.prezzo')}</p>
      </Sezione>

      {/* €/ML */}
      <Sezione titolo={t('filtri.sezione.costoMl')} conteggio={eMin > 0 || eMax < limiti.euroMlMax ? 1 : 0}>
        <div className="flex items-center justify-between text-xs font-medium text-ink">
          <span className="tabular-nums">{formatNumero(eMin, 2)} {t('filtri.unitaEuroMl')}</span>
          <span className="tabular-nums">
            {formatNumero(eMax, 2)}
            {eMax >= limiti.euroMlMax ? '+' : ''} {t('filtri.unitaEuroMl')}
          </span>
        </div>
        <div className="mt-2 space-y-2.5">
          <label className="block">
            <span className="sr-only">{t('filtri.euroMl.min')}</span>
            <input
              type="range"
              className="range"
              min={0}
              max={limiti.euroMlMax}
              step={0.05}
              value={eMin}
              onChange={(e) => {
                const v = Math.min(Number(e.target.value), eMax);
                onChange({ euroMlMin: v <= 0 ? 0 : Math.round(v * 100) / 100 });
              }}
            />
          </label>
          <label className="block">
            <span className="sr-only">{t('filtri.euroMl.max')}</span>
            <input
              type="range"
              className="range"
              min={0}
              max={limiti.euroMlMax}
              step={0.05}
              value={eMax}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v <= eMin && v < limiti.euroMlMax) return;
                onChange({ euroMlMax: v >= limiti.euroMlMax ? 0 : Math.round(v * 100) / 100 });
              }}
            />
          </label>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted">{t('filtri.nota.costoMl')}</p>
      </Sezione>

      {/* BRAND */}
      <Sezione titolo={t('filtri.sezione.brand')} conteggio={filtri.brand.length} aperta>
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{t('filtri.tipoBrand')}</p>
        <div className="mb-3 flex flex-wrap gap-1.5">
          {TIPI_BRAND.map((tipo) => (
            <ChipToggle
              key={tipo.value}
              attivo={filtri.tipoBrand.includes(tipo.value)}
              onClick={() => onChange({ tipoBrand: toggle<TipoBrand>(filtri.tipoBrand, tipo.value) })}
            >
              {tl(tipo.label)}
              <span className="ms-1 text-[10px] tabular-nums opacity-60">{dati.tipi.get(tipo.value) ?? 0}</span>
            </ChipToggle>
          ))}
        </div>
        <label className="relative block">
          <span className="sr-only">{t('filtri.cercaBrand')}</span>
          <input
            type="search"
            value={ricercaBrand}
            onChange={(e) => setRicercaBrand(e.target.value)}
            placeholder={t('filtri.cercaBrandPlaceholder')}
            className="input !rounded-xl !py-2 !text-xs"
          />
        </label>
        <div className="no-scrollbar mt-2 flex gap-1 overflow-x-auto pb-1" role="group" aria-label={t('filtri.filtraPerIniziale')}>
          <button
            type="button"
            onClick={() => setLettera('tutte')}
            aria-pressed={lettera === 'tutte'}
            className={cn(
              'shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold transition-colors',
              lettera === 'tutte' ? 'bg-ink text-paper' : 'bg-ink/5 text-muted hover:text-ink',
            )}
          >
            {t('filtri.tutte')}
          </button>
          {lettereDisponibili.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLettera(l)}
              aria-pressed={lettera === l}
              className={cn(
                'shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold transition-colors',
                lettera === l ? 'bg-ink text-paper' : 'bg-ink/5 text-muted hover:text-ink',
              )}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="mt-2 max-h-64 space-y-2 overflow-y-auto pe-1">
          {brandsPerLettera.length === 0 ? (
            <p className="py-2 text-xs text-muted">{t('filtri.senzaBrand')}</p>
          ) : (
            brandsPerLettera.map(([iniziale, lista]) => (
              <div key={iniziale}>
                <p className="sticky top-0 z-[1] bg-surface/95 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted backdrop-blur-sm">
                  {iniziale}
                </p>
                <ul className="space-y-0.5">
                  {lista.map((b) => {
                    const attivo = filtri.brand.includes(b.brand);
                    return (
                      <li key={b.brand}>
                        <button
                          type="button"
                          aria-pressed={attivo}
                          onClick={() => onChange({ brand: toggle<string>(filtri.brand, b.brand) })}
                          className={cn(
                            'flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-start text-xs transition-colors',
                            attivo ? 'bg-ink text-paper' : 'text-ink/85 hover:bg-ink/5',
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className={cn(
                                'flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border',
                                attivo ? 'border-paper bg-paper text-ink' : 'border-line',
                              )}
                              aria-hidden="true"
                            >
                              {attivo ? <Check className="h-2.5 w-2.5" /> : null}
                            </span>
                            <span className="truncate">{b.brand}</span>
                          </span>
                          <span className="shrink-0 text-[10px] tabular-nums opacity-60">{b.count}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>
      </Sezione>

      {/* NOTE */}
      <Sezione titolo={t('filtri.sezione.note')} conteggio={filtri.noteIncluse.length + filtri.noteEscluse.length} aperta>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-ink/5 p-1" role="group" aria-label={t('filtri.note.modalita')}>
          <button
            type="button"
            onClick={() => setModalitaNota('incluse')}
            aria-pressed={modalitaNota === 'incluse'}
            className={cn(
              'rounded-lg px-2 py-1.5 text-xs font-medium transition-colors',
              modalitaNota === 'incluse' ? 'bg-raised text-ink shadow-soft' : 'text-muted hover:text-ink',
            )}
          >
            {t('filtri.note.contiene', { conteggio: filtri.noteIncluse.length })}
          </button>
          <button
            type="button"
            onClick={() => setModalitaNota('escluse')}
            aria-pressed={modalitaNota === 'escluse'}
            className={cn(
              'rounded-lg px-2 py-1.5 text-xs font-medium transition-colors',
              modalitaNota === 'escluse' ? 'bg-raised text-ink shadow-soft' : 'text-muted hover:text-ink',
            )}
          >
            {t('filtri.note.esclude', { conteggio: filtri.noteEscluse.length })}
          </button>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted">
          {modalitaNota === 'incluse'
            ? t('filtri.nota.noteIncluse')
            : t('filtri.nota.noteEscluse')}
        </p>

        {filtri.noteIncluse.length + filtri.noteEscluse.length > 0 ? (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {filtri.noteIncluse.map((n) => (
              <button
                key={`inc-${n}`}
                type="button"
                onClick={() => onChange({ noteIncluse: filtri.noteIncluse.filter((x) => x !== n) })}
                className="chip !bg-sage/15 !text-sage hover:!bg-sage/25"
                aria-label={t('filtri.note.rimuoviRichiesta', { nota: etichettaNota(n) })}
              >
                + {etichettaNota(n)}
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ))}
            {filtri.noteEscluse.map((n) => (
              <button
                key={`exc-${n}`}
                type="button"
                onClick={() => onChange({ noteEscluse: filtri.noteEscluse.filter((x) => x !== n) })}
                className="chip !border-wine/30 !bg-wine/10 !text-wine hover:!bg-wine/20"
                aria-label={t('filtri.note.rimuoviEsclusa', { nota: etichettaNota(n) })}
              >
                − {etichettaNota(n)}
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            ))}
          </div>
        ) : null}

        <label className="relative mt-2.5 block">
          <span className="sr-only">{t('filtri.cercaNota')}</span>
          <input
            type="search"
            value={ricercaNota}
            onChange={(e) => setRicercaNota(e.target.value)}
            placeholder={t('filtri.cercaNotaPlaceholder')}
            className="input !rounded-xl !py-2 !text-xs"
          />
        </label>
        <div className="mt-2 flex max-h-52 flex-wrap gap-1.5 overflow-y-auto pe-1">
          {noteVisibili.length === 0 ? (
            <p className="py-2 text-xs text-muted">{t('filtri.senzaNote')}</p>
          ) : (
            noteVisibili.map((n) => {
              const inAttiva = listaNoteAttiva.includes(n.id);
              const inOpposta = listaNoteOpposta.includes(n.id);
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => cliccaNota(n.id)}
                  aria-pressed={inAttiva}
                  title={t('filtri.nota.presente', { label: tl(n.label), n: n.count })}
                  className={cn(
                    'chip !px-2.5 !py-1.5 text-[11px]',
                    inAttiva && 'chip-active',
                    inOpposta && !inAttiva && '!border-wine/40 !bg-wine/10 !text-wine line-through',
                    !inAttiva && !inOpposta && 'hover:border-ink/30 hover:bg-ink/5',
                  )}
                >
                  {inAttiva ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                  {tl(n.label)}
                </button>
              );
            })
          )}
        </div>
      </Sezione>

      {/* STAGIONI / CLIMA */}
      <Sezione titolo={t('filtri.sezione.stagioni')} conteggio={filtri.stagioni.length} aperta>
        <div className="flex flex-wrap gap-1.5">
          {STAGIONI_FILTRO.map((s) => (
            <ChipToggle
              key={s.value}
              attivo={filtri.stagioni.includes(s.value)}
              onClick={() => onChange({ stagioni: toggle<StagioneFiltro>(filtri.stagioni, s.value) })}
            >
              {tl(s.label)}
              <span className="ms-1 text-[10px] tabular-nums opacity-60">{dati.stagioni.get(s.value) ?? 0}</span>
            </ChipToggle>
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted">{t('filtri.nota.stagioni')}</p>
      </Sezione>

      {/* OCCASIONI */}
      <Sezione titolo={t('filtri.sezione.occasioni')} conteggio={filtri.occasioni.length}>
        <div className="flex flex-wrap gap-1.5">
          {OCCASIONI.map((o) => (
            <ChipToggle
              key={o}
              attivo={filtri.occasioni.includes(o)}
              onClick={() => onChange({ occasioni: toggle<Occasione>(filtri.occasioni, o) })}
            >
              {tl(o)}
              <span className="ms-1 text-[10px] tabular-nums opacity-60">{dati.occasioni.get(o) ?? 0}</span>
            </ChipToggle>
          ))}
        </div>
      </Sezione>

      {/* PROFILO / GENERE */}
      <Sezione titolo={t('filtri.sezione.profilo')} conteggio={filtri.generi.length}>
        <div className="flex flex-wrap gap-1.5">
          {GENERI.map((g) => (
            <ChipToggle
              key={g}
              attivo={filtri.generi.includes(g)}
              onClick={() => onChange({ generi: toggle<Genere>(filtri.generi, g) })}
            >
              {tl(g)}
              <span className="ms-1 text-[10px] tabular-nums opacity-60">{dati.generi.get(g) ?? 0}</span>
            </ChipToggle>
          ))}
        </div>
        <p className="mt-2 rounded-xl bg-sage/10 px-3 py-2 text-[11px] leading-relaxed text-ink/80">
          <strong className="font-semibold">{t('filtri.nota.profiloTitolo')}</strong>{' '}
          {t('filtri.nota.profiloTesto')}
        </p>
      </Sezione>

      {/* LONGEVITÀ */}
      <Sezione titolo={t('filtri.sezione.longevita')} conteggio={filtri.longevita.length}>
        <div className="flex flex-wrap gap-1.5">
          {LONGEVITA_FASCE.map((l) => (
            <ChipToggle
              key={l.value}
              attivo={filtri.longevita.includes(l.value)}
              onClick={() => onChange({ longevita: toggle<string>(filtri.longevita, l.value) })}
            >
              {tl(l.label)}
              <span className="ms-1 text-[10px] tabular-nums opacity-60">{dati.longevita.get(l.value) ?? 0}</span>
            </ChipToggle>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-muted">{t('filtri.nota.longevita')}</p>
      </Sezione>

      {/* SCIA */}
      <Sezione titolo={t('filtri.sezione.scia')} conteggio={filtri.scia.length}>
        <div className="flex flex-wrap gap-1.5">
          {SCIE.map((s) => (
            <ChipToggle
              key={s}
              attivo={filtri.scia.includes(s)}
              onClick={() => onChange({ scia: toggle<Scia>(filtri.scia, s) })}
            >
              {tl(s)}
              <span className="ms-1 text-[10px] tabular-nums opacity-60">{dati.scie.get(s) ?? 0}</span>
            </ChipToggle>
          ))}
        </div>
      </Sezione>

      {/* ANNO */}
      <Sezione titolo={t('filtri.sezione.anno')} conteggio={aDa > limiti.annoMin || aA < limiti.annoMax ? 1 : 0}>
        <div className="flex items-center justify-between text-xs font-medium text-ink">
          <span className="tabular-nums">{aDa}</span>
          <span className="tabular-nums">{aA}</span>
        </div>
        <div className="mt-2 space-y-2.5">
          <label className="block">
            <span className="sr-only">{t('filtri.anno.min')}</span>
            <input
              type="range"
              className="range"
              min={limiti.annoMin}
              max={limiti.annoMax}
              step={1}
              value={aDa}
              onChange={(e) => {
                const v = Math.min(Number(e.target.value), aA);
                onChange({ annoDa: v <= limiti.annoMin ? 0 : v });
              }}
            />
          </label>
          <label className="block">
            <span className="sr-only">{t('filtri.anno.max')}</span>
            <input
              type="range"
              className="range"
              min={limiti.annoMin}
              max={limiti.annoMax}
              step={1}
              value={aA}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v <= aDa && v < limiti.annoMax) return;
                onChange({ annoA: v >= limiti.annoMax ? 0 : v });
              }}
            />
          </label>
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] text-muted">
          <span>{limiti.annoMin}</span>
          <span>{limiti.annoMax}</span>
        </div>
      </Sezione>

      {/* PROFUMIERE */}
      <Sezione titolo={t('filtri.sezione.naso')} conteggio={filtri.naso.length}>
        <label className="relative block">
          <span className="sr-only">{t('filtri.cercaNaso')}</span>
          <input
            type="search"
            value={ricercaNaso}
            onChange={(e) => setRicercaNaso(e.target.value)}
            placeholder={t('filtri.cercaNasoPlaceholder')}
            className="input !rounded-xl !py-2 !text-xs"
          />
        </label>
        <div className="mt-2 max-h-48 space-y-0.5 overflow-y-auto pe-1">
          {profumieriVisibili.length === 0 ? (
            <p className="py-2 text-xs text-muted">{t('filtri.senzaProfumieri')}</p>
          ) : (
            profumieriVisibili.map((p) => {
              const attivo = filtri.naso.includes(p.value);
              return (
                <button
                  key={p.value}
                  type="button"
                  aria-pressed={attivo}
                  onClick={() => onChange({ naso: toggle<string>(filtri.naso, p.value) })}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-start text-xs transition-colors',
                    attivo ? 'bg-ink text-paper' : 'text-ink/85 hover:bg-ink/5',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        'flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border',
                        attivo ? 'border-paper bg-paper text-ink' : 'border-line',
                      )}
                      aria-hidden="true"
                    >
                      {attivo ? <Check className="h-2.5 w-2.5" /> : null}
                    </span>
                    <span className="truncate">{tl(p.value)}</span>
                  </span>
                  <span className="shrink-0 text-[10px] tabular-nums opacity-60">{p.count}</span>
                </button>
              );
            })
          )}
        </div>
      </Sezione>

      {/* CONCENTRAZIONE */}
      <Sezione titolo={t('filtri.sezione.concentrazione')} conteggio={filtri.conc.length}>
        <div className="flex flex-wrap gap-1.5">
          {CONCENTRAZIONI.map((c) => (
            <ChipToggle
              key={c}
              attivo={filtri.conc.includes(c)}
              onClick={() => onChange({ conc: toggle<Concentrazione>(filtri.conc, c) })}
            >
              {tl(c)}
              <span className="ms-1 text-[10px] tabular-nums opacity-60">{dati.concentrazioni.get(c) ?? 0}</span>
            </ChipToggle>
          ))}
        </div>
      </Sezione>
    </div>
  );
}
