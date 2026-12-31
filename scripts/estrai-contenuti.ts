/**
 * Estrae dal dataset e dai metadati tutte le frasi canoniche italiane
 * che l'interfaccia traduce tramite tl() e le descrizioni brevi per id.
 * Output: src/i18n/content/_sorgente.json
 *
 * Uso:
 *   npx esbuild scripts/estrai-contenuti.ts --bundle --platform=node --format=esm --outfile=%TEMP%/estrai.mjs
 *   node %TEMP%/estrai.mjs
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  CONCENTRAZIONI,
  FAMIGLIE,
  FASCE_ORDER,
  FRASI_METADATI,
  GENERI,
  LONGEVITA_FASCE,
  OCCASIONI,
  SCIE,
  STAGIONI_FILTRO,
  TIPI_PREZZO,
  TIPI_BRAND,
} from '../src/data/metadati';
import catalogo from '../src/data/fragrances.json';

function normalizza(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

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
const mappaCanonica = new Map<string, string>();
for (const gruppo of GRUPPI_SINONIMI) {
  for (const voce of gruppo) mappaCanonica.set(normalizza(voce), gruppo[0]!);
}
const notaCanonica = (nota: string) => mappaCanonica.get(normalizza(nota)) ?? normalizza(nota);
const etichettaNota = (canonica: string) =>
  ETICHETTE_CANONICHE[canonica] ?? canonica.charAt(0).toUpperCase() + canonica.slice(1);

const frasi = new Set<string>();
const aggiungi = (valore: unknown) => {
  if (typeof valore === 'string' && valore.trim().length > 1) frasi.add(valore);
};
const aggiungiLista = (valore: unknown) => {
  if (Array.isArray(valore)) valore.forEach(aggiungi);
  else aggiungi(valore);
};

// Metadati (etichette, descrizioni, disclaimer, quiz, PUNTI_CORPO, ecc.)
for (const f of FRASI_METADATI) aggiungi(f);

// Valori canonici mostrati in tl() da chip filtri, tabelle, card
for (const v of [...FAMIGLIE, ...FASCE_ORDER, ...CONCENTRAZIONI, ...TIPI_BRAND.map((x) => x.value)]) aggiungi(v);
for (const v of [...STAGIONI_FILTRO.map((x) => x.value), ...OCCASIONI, ...GENERI, ...LONGEVITA_FASCE.map((x) => x.value), ...SCIE, ...TIPI_PREZZO]) aggiungi(v);

// Etichette di aiuto di alcuni selettori (lib/fragrance.ts)
for (const v of [
  'Ufficio / Scuola',
  'Sera / All’aperto',
  'Caldo',
  'Mite',
  'Freddo',
  'Note marine',
  'Oud',
  'Legno di cedro',
  'Fava tonka',
  'Gelsomino',
  'Sandalo',
  'Legni biondi',
  "Fiore d'arancio",
]) {
  aggiungi(v);
}

const descrizioni: Record<string, string> = {};

for (const f of catalogo) {
  descrizioni[f.id] = f.descrizione_breve;
  aggiungi(f.sottofamiglia);
  if (/non dichiarato/i.test(f.profumiere)) aggiungi(f.profumiere);
  for (const nota of [...f.piramide.testa, ...f.piramide.cuore, ...f.piramide.fondo]) {
    aggiungi(nota);
    aggiungi(etichettaNota(notaCanonica(nota)));
  }
  for (const a of f.accordi_principali) aggiungi(a.nome);
  for (const p of f.prezzi_formati) {
    aggiungi(p.tipo);
    aggiungi(p.nota_canale);
  }
  aggiungiLista(f.guida_uso.dove_non_metterlo);
  aggiungiLista(f.guida_uso.note_tessuti);
  aggiungiLista(f.abbinamenti.stili_outfit);
  aggiungiLista(f.abbinamenti.note_layering);
}

const sorgente = {
  frasi: Array.from(frasi).sort((a, b) => a.localeCompare(b, 'it')),
  descrizioni,
};

const destinazione = resolve(process.cwd(), 'src/i18n/content/_sorgente.json');
writeFileSync(destinazione, JSON.stringify(sorgente, null, 2) + '\n', 'utf8');
console.log(`Frasi canoniche: ${sorgente.frasi.length}`);
console.log(`Descrizioni: ${Object.keys(sorgente.descrizioni).length}`);
console.log(`Scritto: ${destinazione}`);
