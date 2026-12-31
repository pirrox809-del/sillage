import type {
  Fragrance,
  PuntoCorpo,
  PrezzoFormato,
  StagioneFiltro,
} from '../types/fragrance';
import { CONCENTRAZIONI_INFO, PUNTI_CORPO } from '../data/metadati';
import { clamp, confrontaTesti, formatNumero, normalizza, uniq } from './utils';
import { getLingua, t, td, tl } from '../i18n';

/* ------------------------------------------------------------------ */
/* Prezzi                                                              */
/* ------------------------------------------------------------------ */

export function prezzoMedioFormato(r: PrezzoFormato): number {
  return (r.fascia_min + r.fascia_max) / 2;
}

export function euroPerMlFormato(r: PrezzoFormato): number {
  return r.formato_ml > 0 ? prezzoMedioFormato(r) / r.formato_ml : 0;
}

/** Formato "pieno" di riferimento: il più grande tra i Retail (o tutti se non ci sono Retail). */
export function formatoPieno(f: Fragrance): PrezzoFormato | null {
  const retail = f.prezzi_formati.filter((r) => r.tipo === 'Retail');
  const pool = retail.length ? retail : f.prezzi_formati;
  if (!pool.length) return null;
  return pool.reduce((a, b) => (b.formato_ml > a.formato_ml ? b : a));
}

/** Prezzo indicativo di partenza: il minimo tra i formati Retail (esclusi sample/decant/tester). */
export function prezzoPartenza(f: Fragrance): number {
  const retail = f.prezzi_formati.filter((r) => r.tipo === 'Retail');
  const pool = retail.length ? retail : f.prezzi_formati;
  return pool.length ? Math.min(...pool.map((r) => r.fascia_min)) : 0;
}

/** €/ml medio del formato pieno di riferimento. */
export function euroPerMl(f: Fragrance): number {
  const r = formatoPieno(f);
  return r ? euroPerMlFormato(r) : 0;
}

export function prezzoPieno(f: Fragrance): number {
  const r = formatoPieno(f);
  return r ? prezzoMedioFormato(r) : 0;
}

export function etichettaFormato(r: PrezzoFormato): string {
  const base = r.formato_ml >= 1 ? `${r.formato_ml} ml` : `${Math.round(r.formato_ml * 1000)} µl`;
  return r.tipo === 'Retail' ? base : `${base} · ${tl(r.tipo)}`;
}

export function migliorFormatoPerMl(f: Fragrance): PrezzoFormato | null {
  const retail = f.prezzi_formati.filter((r) => r.tipo === 'Retail');
  const pool = retail.length ? retail : f.prezzi_formati;
  if (!pool.length) return null;
  return pool.reduce((best, r) => (euroPerMlFormato(r) < euroPerMlFormato(best) ? r : best));
}

/* ------------------------------------------------------------------ */
/* Note olfattive                                                      */
/* ------------------------------------------------------------------ */

const GRUPPI_SINONIMI: string[][] = [
  ['nota marina', 'note marine', 'acqua di mare'],
  ['oud', 'legno di agar', 'legno di agar (oud)', 'agar'],
  ['legno di cedro', 'cedro'],
  ['fava tonka', 'tonka'],
  ['gelsomino', 'gelsomino sambac'],
  ['sandalo', 'legno di sandalo'],
  ['legni', 'legni biondi'],
  ['cognac', 'calvados'],
];

const ETICHETTE_CANONICHE: Record<string, string> = {
  'nota marina': 'Note marine',
  oud: 'Oud',
  'legno di cedro': 'Legno di cedro',
  'fava tonka': 'Fava tonka',
  gelsomino: 'Gelsomino',
  sandalo: 'Sandalo',
  legni: 'Legni biondi',
  "fiore d'arancio": "Fiore d'arancio",
};

const MAPPA_CANONICA = new Map<string, string>();
for (const gruppo of GRUPPI_SINONIMI) {
  for (const voce of gruppo) MAPPA_CANONICA.set(normalizza(voce), gruppo[0]!);
}

export function notaCanonica(nota: string): string {
  const k = normalizza(nota);
  return MAPPA_CANONICA.get(k) ?? k;
}

export function etichettaNota(canonica: string): string {
  const custom = ETICHETTE_CANONICHE[canonica];
  if (custom) return tl(custom);
  const etichetta = canonica.charAt(0).toUpperCase() + canonica.slice(1);
  return tl(etichetta);
}

export function noteTutte(f: Fragrance): string[] {
  return [...f.piramide.testa, ...f.piramide.cuore, ...f.piramide.fondo];
}

export function noteCanoniche(f: Fragrance): string[] {
  return uniq(noteTutte(f).map(notaCanonica));
}

/** Un profumo "contiene" una nota se una qualsiasi delle sue note corrisponde (anche per inclusione). */
export function contieneNota(f: Fragrance, notaSelezionata: string): boolean {
  const target = notaCanonica(notaSelezionata);
  return noteCanoniche(f).some((n) => n === target || n.includes(target) || target.includes(n));
}

export interface NotaVoce {
  id: string;
  label: string;
  count: number;
}

/** Vocabolario delle note presente nel catalogo corrente (con conteggio profumi). */
export function vocabolarioNote(catalogo: Fragrance[]): NotaVoce[] {
  const mappa = new Map<string, { label: string; count: number }>();
  for (const f of catalogo) {
    const viste = new Set<string>();
    for (const nota of noteTutte(f)) {
      const canon = notaCanonica(nota);
      if (viste.has(canon)) continue;
      viste.add(canon);
      const voce = mappa.get(canon);
      if (voce) {
        voce.count += 1;
        // preferisce un'etichetta più specifica se disponibile
        if (voce.label === canon) voce.label = nota;
      } else {
        mappa.set(canon, { label: nota, count: 1 });
      }
    }
  }
  return Array.from(mappa.entries())
    .map(([id, v]) => ({ id, label: v.label, count: v.count }))
    .sort((a, b) => confrontaTesti(tl(a.label), tl(b.label)));
}

/* ------------------------------------------------------------------ */
/* Ricerca e filtri di dominio                                         */
/* ------------------------------------------------------------------ */

const cacheTesto = new WeakMap<Fragrance, { lingua: string; testo: string }>();

export function testoCercabile(f: Fragrance): string {
  const lingua = getLingua();
  const cached = cacheTesto.get(f);
  if (cached && cached.lingua === lingua) return cached.testo;
  const info = CONCENTRAZIONI_INFO[f.concentrazione];
  const parti: string[] = [
    f.nome,
    f.brand,
    f.tipo_brand,
    tl(f.tipo_brand),
    f.famiglia_principale,
    tl(f.famiglia_principale),
    f.sottofamiglia,
    tl(f.sottofamiglia),
    f.profumiere,
    tl(f.profumiere),
    f.genere_percepito,
    tl(f.genere_percepito),
    f.fascia_prezzo,
    tl(f.fascia_prezzo),
    f.concentrazione,
    info?.nome ?? '',
    tl(info?.nome ?? ''),
    f.descrizione_breve,
    td(f.id, f.descrizione_breve),
    ...f.occasioni.flatMap((o) => [o, tl(o)]),
    ...noteTutte(f),
    ...noteTutte(f).map((n) => tl(etichettaNota(notaCanonica(n)))),
    ...f.accordi_principali.flatMap((a) => [a.nome, tl(a.nome)]),
  ];
  for (const [k, v] of Object.entries(f.stagioni)) {
    if (v >= 60) parti.push(k, tl(k.charAt(0).toUpperCase() + k.slice(1)));
  }
  if (f.stagioni.estate >= 85 && f.stagioni.inverno <= 45) {
    parti.push('caldo intenso', tl('Caldo intenso'), tl('Estate'), 'hot');
  }
  if (f.stagioni.inverno >= 80 && f.stagioni.estate <= 55) {
    parti.push('freddo rigido', tl('Freddo rigido'), tl('Inverno'), 'cold');
  }
  const testo = normalizza(parti.join(' '));
  cacheTesto.set(f, { lingua, testo });
  return testo;
}

export function corrispondeRicerca(f: Fragrance, query: string): boolean {
  const tokens = normalizza(query).split(' ').filter(Boolean);
  if (!tokens.length) return true;
  const testo = testoCercabile(f);
  return tokens.every((t) => testo.includes(t));
}

export function adattoStagione(f: Fragrance, stagione: StagioneFiltro): boolean {
  switch (stagione) {
    case 'Primavera':
      return f.stagioni.primavera >= 60;
    case 'Estate':
      return f.stagioni.estate >= 60;
    case 'Autunno':
      return f.stagioni.autunno >= 60;
    case 'Inverno':
      return f.stagioni.inverno >= 60;
    case 'Caldo intenso':
      return f.stagioni.estate >= 85 && f.stagioni.inverno <= 45;
    case 'Freddo rigido':
      return f.stagioni.inverno >= 80 && f.stagioni.estate <= 55;
    default:
      return true;
  }
}

export type FasciaLongevita = 'Bassa' | 'Media' | 'Alta' | 'Lunga durata';

export function fasciaLongevita(punteggio: number): FasciaLongevita {
  if (punteggio >= 4.5) return 'Lunga durata';
  if (punteggio >= 4.0) return 'Alta';
  if (punteggio >= 3.0) return 'Media';
  return 'Bassa';
}

export function punteggioProiezione(f: Fragrance): number {
  const mappa: Record<string, number> = { Intima: 1.8, Moderata: 2.9, Marcata: 3.8, Intensa: 4.6 };
  return mappa[f.metriche.proiezione] ?? f.metriche.punteggio_scia;
}

/* ------------------------------------------------------------------ */
/* Timeline olfattiva                                                  */
/* ------------------------------------------------------------------ */

export interface PuntoTimeline {
  ora: number;
  etichetta: string;
  Testa: number;
  Cuore: number;
  Fondo: number;
}

function gamma(t: number, picco: number): number {
  if (t <= 0) return 0;
  const x = t / picco;
  return x * Math.exp(1 - x);
}

export function formatOra(ore: number): string {
  if (ore <= 0) return `0 ${t('comune.unitaOra')}`;
  if (ore < 1) return `${Math.round(ore * 60)} ${t('comune.unitaMinuto')}`;
  const arrotondato = Math.round(ore * 10) / 10;
  const s = formatNumero(arrotondato, Number.isInteger(arrotondato) ? 0 : 1);
  return `${s} ${t('comune.unitaOra')}`;
}

/** Curva di evoluzione 0 → fine longevità: testa, cuore e fondo. */
export function generaTimeline(f: Fragrance): PuntoTimeline[] {
  const lmax = clamp(f.metriche.longevita_ore_max, 4, 14);
  const durata = Math.max(lmax + 1, 6);
  const passi = 30;
  const piccoCuore = 1.6;
  const piccoFondo = Math.max(2.5, durata * 0.4);
  const forzaFondo = clamp(0.78 + (f.metriche.punteggio_longevita - 3) * 0.09, 0.62, 1);
  const out: PuntoTimeline[] = [];
  for (let i = 0; i <= passi; i++) {
    const t = (durata * i) / passi;
    const testa = 100 * Math.exp(-t / 0.4);
    const cuore = 92 * gamma(t, piccoCuore);
    const fondo = 96 * forzaFondo * gamma(t, piccoFondo);
    out.push({
      ora: Math.round(t * 100) / 100,
      etichetta: formatOra(t),
      Testa: Math.round(testa),
      Cuore: Math.round(cuore),
      Fondo: Math.round(fondo),
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Spruzzi (dashboard e calcolatore)                                   */
/* ------------------------------------------------------------------ */

export type ContestoSpruzzi = 'ufficio' | 'quotidiano' | 'sera';
export type ClimaSpruzzi = 'caldo' | 'mite' | 'freddo';

export const CONTESTI_SPRUZZI: { value: ContestoSpruzzi; label: string }[] = [
  { value: 'ufficio', label: 'Ufficio / Scuola' },
  { value: 'quotidiano', label: 'Quotidiano' },
  { value: 'sera', label: 'Sera / All’aperto' },
];

export const CLIMI_SPRUZZI: { value: ClimaSpruzzi; label: string }[] = [
  { value: 'caldo', label: 'Caldo' },
  { value: 'mite', label: 'Mite' },
  { value: 'freddo', label: 'Freddo' },
];

export function parseRangeSpruzzi(valore: string): { min: number; max: number } {
  const numeri = valore.match(/\d+/g)?.map(Number) ?? [];
  if (!numeri.length) return { min: 2, max: 2 };
  return { min: Math.min(...numeri), max: Math.max(...numeri) };
}

export interface PianoSpruzzi {
  valore: string;
  min: number;
  max: number;
  punti: PuntoCorpo[];
  consigli: string[];
}

export function pianoSpruzzi(f: Fragrance, contesto: ContestoSpruzzi, clima: ClimaSpruzzi): PianoSpruzzi {
  const chiave = `${contesto}_${clima}`;
  const valore = f.guida_uso.spruzzi[chiave] ?? '2';
  const { min, max } = parseRangeSpruzzi(valore);
  let punti = [...f.guida_uso.punti_consigliati];
  const riduci = contesto === 'ufficio' || clima === 'caldo';
  if (riduci && punti.length > 2) punti = punti.slice(0, 2);
  if (contesto === 'sera' && clima !== 'caldo' && !punti.includes('nuca')) {
    punti = [...punti.slice(0, 3), 'nuca'];
  }
  const consigli: string[] = [];
  if (contesto === 'ufficio') {
    consigli.push(t('consiglio.ufficio'));
  } else if (contesto === 'sera') {
    consigli.push(t('consiglio.sera'));
  } else {
    consigli.push(t('consiglio.quotidiano'));
  }
  if (clima === 'caldo') {
    consigli.push(t('consiglio.caldo'));
  } else if (clima === 'freddo') {
    consigli.push(t('consiglio.freddo'));
  } else {
    consigli.push(t('consiglio.mite'));
  }
  if (['Extrait', 'Parfum', 'Olio'].includes(f.concentrazione)) {
    consigli.push(t('consiglio.concentrazioneAlta'));
  } else if (['Eau Fraîche', 'EDC', 'Body Mist'].includes(f.concentrazione)) {
    consigli.push(t('consiglio.concentrazioneLeggera'));
  }
  return { valore, min, max, punti, consigli };
}

export function descrizionePunti(punti: PuntoCorpo[]): string {
  return punti.map((p) => tl(PUNTI_CORPO[p].label)).join(', ');
}

/* ------------------------------------------------------------------ */
/* Note comuni (confronto)                                             */
/* ------------------------------------------------------------------ */

/** Note canoniche presenti in TUTTI i profumi confrontati. */
export function noteComuni(profumi: Fragrance[]): string[] {
  if (profumi.length < 2) return [];
  const sets = profumi.map((f) => new Set(noteCanoniche(f)));
  const primo = Array.from(sets[0]!);
  return primo.filter((n) => sets.every((s) => s.has(n)));
}

export function notaInElenco(nota: string, elencoComuni: string[]): boolean {
  const canon = notaCanonica(nota);
  return elencoComuni.includes(canon);
}

/* ------------------------------------------------------------------ */
/* Etichette e helper vari                                             */
/* ------------------------------------------------------------------ */

export const ETICHETTE_ALTERNATIVE = [
  'Più accessibile',
  'Più intensa / superiore',
  'Variante stagionale',
] as const;

export function brandSlug(brand: string): string {
  return normalizza(brand).replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export function linkProfilo(f: Fragrance): string {
  return `#/profumo/${encodeURIComponent(f.id)}`;
}

export function badgeConcentrazione(f: Fragrance): string {
  return tl(CONCENTRAZIONI_INFO[f.concentrazione]?.badge ?? f.concentrazione);
}
