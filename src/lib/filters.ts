import type {
  BrandInfo,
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
  FASCE,
  FASCE_ORDER,
  GENERI,
  LONGEVITA_FASCE,
  OCCASIONI,
  ORDINAMENTI,
  SCIE,
  STAGIONI_FILTRO,
  TIPI_BRAND_VALUES,
} from '../data/metadati';
import {
  adattoStagione,
  brandSlug,
  contieneNota,
  corrispondeRicerca,
  etichettaNota,
  euroPerMl,
  fasciaLongevita,
  prezzoPartenza,
} from './fragrance';
import { confrontaTesti, formatEuro, formatNumero, normalizza } from './utils';
import { t, tl } from '../i18n';

export interface LimitiCatalogo {
  prezzoMax: number;
  euroMlMax: number;
  annoMin: number;
  annoMax: number;
}

export interface CatalogFilters {
  q: string;
  fascia: FasciaPrezzo[];
  conc: Concentrazione[];
  brand: string[];
  tipoBrand: TipoBrand[];
  famiglie: Famiglia[];
  sottofamiglie: string[];
  noteIncluse: string[];
  noteEscluse: string[];
  stagioni: StagioneFiltro[];
  occasioni: Occasione[];
  generi: Genere[];
  longevita: string[];
  scia: Scia[];
  prezzoMin: number;
  prezzoMax: number;
  euroMlMin: number;
  euroMlMax: number;
  annoDa: number;
  annoA: number;
  naso: string[];
  ord: string;
}

export const FILTRI_DEFAULT: CatalogFilters = {
  q: '',
  fascia: [],
  conc: [],
  brand: [],
  tipoBrand: [],
  famiglie: [],
  sottofamiglie: [],
  noteIncluse: [],
  noteEscluse: [],
  stagioni: [],
  occasioni: [],
  generi: [],
  longevita: [],
  scia: [],
  prezzoMin: 0,
  prezzoMax: 0,
  euroMlMin: 0,
  euroMlMax: 0,
  annoDa: 0,
  annoA: 0,
  naso: [],
  ord: 'popolarita',
};

/** Limiti dinamici calcolati sul catalogo corrente. */
export function limitiCatalogo(catalogo: Fragrance[]): LimitiCatalogo {
  if (!catalogo.length) return { prezzoMax: 100, euroMlMax: 5, annoMin: 1900, annoMax: 2026 };
  const prezzi = catalogo.map(prezzoPartenza);
  const perMl = catalogo.map(euroPerMl);
  const anni = catalogo.map((f) => f.anno).filter((n) => Number.isFinite(n));
  return {
    prezzoMax: Math.ceil(Math.max(...prezzi) / 10) * 10,
    euroMlMax: Math.ceil(Math.max(...perMl) * 2) / 2,
    annoMin: Math.min(...anni),
    annoMax: Math.max(...anni),
  };
}

/* ------------------------------------------------------------------ */
/* Serializzazione URL                                                 */
/* ------------------------------------------------------------------ */

function lista(query: URLSearchParams, key: string): string[] {
  const raw = query.get(key);
  if (!raw) return [];
  return Array.from(new Set(raw.split(',').map((s) => s.trim()).filter(Boolean)));
}

function numero(query: URLSearchParams, key: string): number {
  const raw = query.get(key);
  if (raw === null || raw === '') return 0;
  const n = Number(raw);
  return Number.isFinite(n) ? n : 0;
}

function filtraEnum<T extends string>(valori: string[], ammessi: readonly T[]): T[] {
  return valori.filter((v): v is T => (ammessi as readonly string[]).includes(v));
}

export function filtriDaQuery(query: URLSearchParams): CatalogFilters {
  const ord = query.get('ord') ?? 'popolarita';
  return {
    q: query.get('q') ?? '',
    fascia: filtraEnum(lista(query, 'fascia'), FASCE_ORDER),
    conc: filtraEnum(lista(query, 'conc'), CONCENTRAZIONI),
    brand: lista(query, 'brand'),
    tipoBrand: filtraEnum(lista(query, 'tb'), TIPI_BRAND_VALUES),
    famiglie: filtraEnum(lista(query, 'fam'), FAMIGLIE),
    sottofamiglie: lista(query, 'sub'),
    noteIncluse: lista(query, 'inc'),
    noteEscluse: lista(query, 'exc'),
    stagioni: filtraEnum(lista(query, 'stag'), STAGIONI_FILTRO.map((s) => s.value)),
    occasioni: filtraEnum(lista(query, 'occ'), OCCASIONI),
    generi: filtraEnum(lista(query, 'gen'), GENERI),
    longevita: filtraEnum(lista(query, 'long'), LONGEVITA_FASCE.map((l) => l.value)),
    scia: filtraEnum(lista(query, 'scia'), SCIE),
    prezzoMin: numero(query, 'pmin'),
    prezzoMax: numero(query, 'pmax'),
    euroMlMin: numero(query, 'emin'),
    euroMlMax: numero(query, 'emax'),
    annoDa: numero(query, 'ada'),
    annoA: numero(query, 'aad'),
    naso: lista(query, 'naso'),
    ord: ORDINAMENTI.some((o) => o.value === ord) ? ord : 'popolarita',
  };
}

export function filtriAQuery(f: CatalogFilters): URLSearchParams {
  const sp = new URLSearchParams();
  const addList = (key: string, valori: string[]) => {
    if (valori.length) sp.set(key, valori.join(','));
  };
  if (f.q.trim()) sp.set('q', f.q.trim());
  addList('fascia', f.fascia);
  addList('conc', f.conc);
  addList('brand', f.brand);
  addList('tb', f.tipoBrand);
  addList('fam', f.famiglie);
  addList('sub', f.sottofamiglie);
  addList('inc', f.noteIncluse);
  addList('exc', f.noteEscluse);
  addList('stag', f.stagioni);
  addList('occ', f.occasioni);
  addList('gen', f.generi);
  addList('long', f.longevita);
  addList('scia', f.scia);
  if (f.prezzoMin > 0) sp.set('pmin', String(f.prezzoMin));
  if (f.prezzoMax > 0) sp.set('pmax', String(f.prezzoMax));
  if (f.euroMlMin > 0) sp.set('emin', String(f.euroMlMin));
  if (f.euroMlMax > 0) sp.set('emax', String(f.euroMlMax));
  if (f.annoDa > 0) sp.set('ada', String(f.annoDa));
  if (f.annoA > 0) sp.set('aad', String(f.annoA));
  addList('naso', f.naso);
  if (f.ord !== 'popolarita') sp.set('ord', f.ord);
  return sp;
}

/* ------------------------------------------------------------------ */
/* Applicazione filtri + ordinamento                                   */
/* ------------------------------------------------------------------ */

export function ordinaProfumi(lista: Fragrance[], ord: string): Fragrance[] {
  const out = [...lista];
  const alfabetico = (a: Fragrance, b: Fragrance) =>
    confrontaTesti(a.nome, b.nome) || confrontaTesti(a.brand, b.brand);
  switch (ord) {
    case 'prezzo-asc':
      out.sort((a, b) => prezzoPartenza(a) - prezzoPartenza(b) || alfabetico(a, b));
      break;
    case 'prezzo-desc':
      out.sort((a, b) => prezzoPartenza(b) - prezzoPartenza(a) || alfabetico(a, b));
      break;
    case 'euro-ml-asc':
      out.sort((a, b) => euroPerMl(a) - euroPerMl(b) || alfabetico(a, b));
      break;
    case 'longevita-desc':
      out.sort(
        (a, b) =>
          b.metriche.punteggio_longevita - a.metriche.punteggio_longevita ||
          b.metriche.longevita_ore_max - a.metriche.longevita_ore_max ||
          alfabetico(a, b),
      );
      break;
    case 'scia-desc':
      out.sort(
        (a, b) => b.metriche.punteggio_scia - a.metriche.punteggio_scia || alfabetico(a, b),
      );
      break;
    case 'valutazione-desc':
      out.sort(
        (a, b) => b.metriche.valutazione_media - a.metriche.valutazione_media || alfabetico(a, b),
      );
      break;
    case 'anno-desc':
      out.sort((a, b) => b.anno - a.anno || alfabetico(a, b));
      break;
    case 'alfabetico-asc':
      out.sort(alfabetico);
      break;
    case 'popolarita':
    default:
      out.sort(
        (a, b) => (b.popolarita ?? 0) - (a.popolarita ?? 0) || alfabetico(a, b),
      );
  }
  return out;
}

export function applicaFiltri(
  catalogo: Fragrance[],
  f: CatalogFilters,
  limiti: LimitiCatalogo,
): Fragrance[] {
  const q = f.q.trim();
  const pMin = f.prezzoMin > 0 ? f.prezzoMin : 0;
  const pMax = f.prezzoMax > 0 ? f.prezzoMax : limiti.prezzoMax;
  const eMin = f.euroMlMin > 0 ? f.euroMlMin : 0;
  const eMax = f.euroMlMax > 0 ? f.euroMlMax : limiti.euroMlMax;
  const aDa = f.annoDa > 0 ? f.annoDa : limiti.annoMin;
  const aA = f.annoA > 0 ? f.annoA : limiti.annoMax;

  const filtrati = catalogo.filter((p) => {
    if (q && !corrispondeRicerca(p, q)) return false;
    if (f.fascia.length && !f.fascia.includes(p.fascia_prezzo)) return false;
    if (f.conc.length && !f.conc.includes(p.concentrazione)) return false;
    if (f.brand.length && !f.brand.includes(p.brand)) return false;
    if (f.tipoBrand.length && !f.tipoBrand.includes(p.tipo_brand)) return false;
    if (f.famiglie.length && !f.famiglie.includes(p.famiglia_principale)) return false;
    if (f.sottofamiglie.length && !f.sottofamiglie.includes(p.sottofamiglia)) return false;
    if (f.noteIncluse.length && !f.noteIncluse.every((n) => contieneNota(p, n))) return false;
    if (f.noteEscluse.length && f.noteEscluse.some((n) => contieneNota(p, n))) return false;
    if (f.stagioni.length && !f.stagioni.some((s) => adattoStagione(p, s))) return false;
    if (f.occasioni.length && !p.occasioni.some((o) => f.occasioni.includes(o as Occasione))) return false;
    if (f.generi.length && !f.generi.includes(p.genere_percepito)) return false;
    if (f.longevita.length && !f.longevita.includes(fasciaLongevita(p.metriche.punteggio_longevita))) return false;
    if (f.scia.length && !f.scia.includes(p.metriche.scia)) return false;
    if (f.naso.length && !f.naso.includes(p.profumiere)) return false;
    if (p.anno < aDa || p.anno > aA) return false;
    const pp = prezzoPartenza(p);
    if (pp < pMin - 0.001 || pp > pMax + 0.001) return false;
    const em = euroPerMl(p);
    if (em < eMin - 0.001 || em > eMax + 0.001) return false;
    return true;
  });

  return ordinaProfumi(filtrati, f.ord);
}

/* ------------------------------------------------------------------ */
/* Chip dei filtri attivi e conteggi                                   */
/* ------------------------------------------------------------------ */

export interface ChipFiltro {
  id: string;
  campo: keyof CatalogFilters | 'range';
  valore: string;
  label: string;
}

export function chipFiltriAttivi(f: CatalogFilters, limiti: LimitiCatalogo): ChipFiltro[] {
  const chips: ChipFiltro[] = [];
  const pushList = (campo: keyof CatalogFilters, valori: string[], prefisso = '', traduci = true) => {
    for (const v of valori) {
      const valore = traduci ? tl(v) : v;
      chips.push({
        id: `${String(campo)}:${v}`,
        campo,
        valore: v,
        label: prefisso ? t('filtri.chipPrefisso', { prefisso: t(prefisso), valore }) : valore,
      });
    }
  };
  if (f.q.trim()) chips.push({ id: 'q', campo: 'q', valore: f.q.trim(), label: t('filtri.chipRicerca', { q: f.q.trim() }) });
  pushList('famiglie', f.famiglie, 'filtri.prefFamiglia');
  pushList('sottofamiglie', f.sottofamiglie, 'filtri.prefSottofamiglia');
  pushList('fascia', f.fascia, 'filtri.prefFascia');
  pushList('conc', f.conc, 'filtri.prefConcentrazione');
  pushList('brand', f.brand, 'filtri.prefBrand', false);
  pushList('tipoBrand', f.tipoBrand, 'filtri.prefTipoBrand');
  for (const n of f.noteIncluse) {
    chips.push({
      id: `noteIncluse:${n}`,
      campo: 'noteIncluse',
      valore: n,
      label: t('filtri.chipContiene', { nota: etichettaNota(n) }),
    });
  }
  for (const n of f.noteEscluse) {
    chips.push({
      id: `noteEscluse:${n}`,
      campo: 'noteEscluse',
      valore: n,
      label: t('filtri.chipEsclude', { nota: etichettaNota(n) }),
    });
  }
  pushList('stagioni', f.stagioni, 'filtri.prefStagione');
  pushList('occasioni', f.occasioni, 'filtri.prefOccasione');
  pushList('generi', f.generi, 'filtri.prefProfilo');
  pushList('longevita', f.longevita, 'filtri.prefLongevita');
  pushList('scia', f.scia, 'filtri.prefScia');
  pushList('naso', f.naso, 'filtri.prefNaso');
  if (f.prezzoMin > 0 || f.prezzoMax > 0) {
    const da = formatEuro(f.prezzoMin > 0 ? f.prezzoMin : 0);
    const a = formatEuro(f.prezzoMax > 0 ? f.prezzoMax : limiti.prezzoMax);
    chips.push({ id: 'prezzo', campo: 'range', valore: 'prezzo', label: t('filtri.chipPrezzo', { da, a }) });
  }
  if (f.euroMlMin > 0 || (f.euroMlMax > 0 && f.euroMlMax < limiti.euroMlMax)) {
    const da = formatNumero(f.euroMlMin > 0 ? f.euroMlMin : 0, 2);
    const a = formatNumero(f.euroMlMax > 0 ? f.euroMlMax : limiti.euroMlMax, 2);
    chips.push({ id: 'euroMl', campo: 'range', valore: 'euroMl', label: t('filtri.chipEuroMl', { da, a }) });
  }
  if (f.annoDa > 0 || (f.annoA > 0 && f.annoA < limiti.annoMax)) {
    const da = f.annoDa > 0 ? f.annoDa : limiti.annoMin;
    const a = f.annoA > 0 ? f.annoA : limiti.annoMax;
    chips.push({ id: 'anno', campo: 'range', valore: 'anno', label: t('filtri.chipAnno', { da, a }) });
  }
  return chips;
}

export function rimuoviChip(f: CatalogFilters, chip: ChipFiltro): CatalogFilters {
  if (chip.campo === 'range') {
    if (chip.valore === 'prezzo') return { ...f, prezzoMin: 0, prezzoMax: 0 };
    if (chip.valore === 'euroMl') return { ...f, euroMlMin: 0, euroMlMax: 0 };
    if (chip.valore === 'anno') return { ...f, annoDa: 0, annoA: 0 };
    return f;
  }
  if (chip.campo === 'q') return { ...f, q: '' };
  const campo = chip.campo;
  const attuale = f[campo];
  if (Array.isArray(attuale)) {
    return { ...f, [campo]: (attuale as string[]).filter((v) => v !== chip.valore) } as CatalogFilters;
  }
  return f;
}

/** Numero di filtri attivi (esclude ordinamento; include la ricerca). */
export function contaFiltriAttivi(f: CatalogFilters, limiti: LimitiCatalogo): number {
  let n = 0;
  if (f.q.trim()) n++;
  n += f.fascia.length + f.conc.length + f.brand.length + f.tipoBrand.length;
  n += f.famiglie.length + f.sottofamiglie.length + f.noteIncluse.length + f.noteEscluse.length;
  n += f.stagioni.length + f.occasioni.length + f.generi.length + f.longevita.length + f.scia.length + f.naso.length;
  if (f.prezzoMin > 0 || f.prezzoMax > 0) n++;
  if (f.euroMlMin > 0 || (f.euroMlMax > 0 && f.euroMlMax < limiti.euroMlMax)) n++;
  if (f.annoDa > 0 || (f.annoA > 0 && f.annoA < limiti.annoMax)) n++;
  return n;
}

export function filtriVuoti(f: CatalogFilters): boolean {
  return JSON.stringify({ ...f, ord: 'popolarita' }) === JSON.stringify(FILTRI_DEFAULT);
}

/* ------------------------------------------------------------------ */
/* Liste derivate per la UI                                            */
/* ------------------------------------------------------------------ */

export function listaBrand(catalogo: Fragrance[]): BrandInfo[] {
  const mappa = new Map<string, { tipi: Set<TipoBrand>; count: number }>();
  for (const f of catalogo) {
    const voce = mappa.get(f.brand);
    if (voce) {
      voce.count += 1;
      voce.tipi.add(f.tipo_brand);
    } else {
      mappa.set(f.brand, { tipi: new Set([f.tipo_brand]), count: 1 });
    }
  }
  return Array.from(mappa.entries())
    .map(([brand, v]) => ({ brand, tipi: Array.from(v.tipi), count: v.count }))
    .sort((a, b) => confrontaTesti(a.brand, b.brand));
}

export function letteraBrand(brand: string): string {
  const n = normalizza(brand);
  const c = (n[0] ?? '#').toUpperCase();
  return /[A-Z]/.test(c) ? c : '#';
}

export function listaSottofamiglie(catalogo: Fragrance[]): { value: string; count: number }[] {
  const mappa = new Map<string, number>();
  for (const f of catalogo) mappa.set(f.sottofamiglia, (mappa.get(f.sottofamiglia) ?? 0) + 1);
  return Array.from(mappa.entries())
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => confrontaTesti(tl(a.value), tl(b.value)));
}

export function listaProfumieri(catalogo: Fragrance[]): { value: string; count: number }[] {
  const mappa = new Map<string, number>();
  for (const f of catalogo) mappa.set(f.profumiere, (mappa.get(f.profumiere) ?? 0) + 1);
  return Array.from(mappa.entries())
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => confrontaTesti(tl(a.value), tl(b.value)));
}

export function brandKey(brand: string): string {
  return brandSlug(brand);
}

export const ETICHETTE_FASCIA: Record<FasciaPrezzo, string> = Object.fromEntries(
  FASCE.map((x) => [x.value, x.label]),
) as Record<FasciaPrezzo, string>;
