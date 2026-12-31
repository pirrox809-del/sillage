#!/usr/bin/env node
/**
 * Verifica la copertura delle traduzioni:
 *  - chiavi UI mancanti / extra / con segnaposto diversi rispetto all'italiano
 *  - frasi canoniche e descrizioni mancanti (src/i18n/content/_sorgente.json)
 *  - struttura dei contenuti Routine per lingua
 *
 * Uso: node scripts/verifica-i18n.mjs [--verbose] [--lang=en]
 */
import { buildSync } from 'esbuild';
import { existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const tmp = mkdtempSync(path.join(tmpdir(), 'sillage-i18n-'));
const args = process.argv.slice(2);
const verbose = args.includes('--verbose');
const soloLingua = (args.find((a) => a.startsWith('--lang=')) ?? '').split('=')[1] ?? null;
let contatore = 0;

async function caricaModulo(rel) {
  const out = path.join(tmp, `m${++contatore}.mjs`);
  buildSync({
    entryPoints: [path.join(root, rel)],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: out,
    jsx: 'automatic',
    logLevel: 'silent',
  });
  return import(pathToFileURL(out).href);
}

async function carica(rel) {
  return (await caricaModulo(rel)).default;
}

const LINGUE = ['en', 'fr', 'es', 'de', 'pt', 'ar', 'ja', 'zh'];
const it = await carica('src/i18n/locales/it/index.ts');
const chiaviIt = Object.keys(it);

/* Duplicati tra i frammenti italiani */
const dirIt = path.join(root, 'src/i18n/locales/it');
const visti = new Map();
const duplicati = [];
for (const file of readdirSync(dirIt).filter((f) => f.endsWith('.ts') && f !== 'index.ts')) {
  const testo = readFileSync(path.join(dirIt, file), 'utf8');
  const re = /^\s*(['"])((?:\\.|(?!\1).)+)\1\s*:/gm;
  let m;
  while ((m = re.exec(testo))) {
    const k = m[2];
    if (visti.has(k)) duplicati.push(`${k} (${visti.get(k)} / ${file})`);
    else visti.set(k, file);
  }
}
if (duplicati.length) {
  console.log(`⚠ Chiavi duplicate nei frammenti italiani (${duplicati.length}): ${duplicati.join(', ')}`);
}

/* Sorgente contenuti */
const sorgente = JSON.parse(readFileSync(path.join(root, 'src/i18n/content/_sorgente.json'), 'utf8'));
const moduloRoutine = await caricaModulo('src/data/routine.ts');
const routineItalian = moduloRoutine.ROUTINE_IT ?? moduloRoutine.default?.ROUTINE_IT ?? moduloRoutine.default;

function appiattisci(valore, prefisso = '', out = new Map()) {
  if (typeof valore === 'string') out.set(prefisso, valore);
  else if (Array.isArray(valore)) valore.forEach((v, i) => appiattisci(v, `${prefisso}[${i}]`, out));
  else if (valore && typeof valore === 'object') {
    for (const [k, v] of Object.entries(valore)) appiattisci(v, prefisso ? `${prefisso}.${k}` : k, out);
  }
  return out;
}

function segnaposto(s) {
  return [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
}

function campione(lista, max = 12) {
  if (!lista.length) return '';
  const scorcio = lista.slice(0, max).join(' · ');
  return lista.length > max ? `${scorcio} · … (+${lista.length - max})` : scorcio;
}

const problemi = [];
const righe = [];

for (const lang of LINGUE) {
  if (soloLingua && lang !== soloLingua) continue;
  const esito = { lang, uiMancanti: [], uiExtra: [], uiIdentiche: [], uiSegnaposto: [], frasiMancanti: [], frasiIdentiche: [], descMancanti: [], descIdentiche: [], routine: '—', routineMancanti: [], routineIdentiche: [] };

  /* UI */
  const diz = await carica(`src/i18n/locales/${lang}.ts`);
  for (const k of chiaviIt) {
    if (!(k in diz) || typeof diz[k] !== 'string' || (it[k].trim() !== '' && !diz[k].trim())) esito.uiMancanti.push(k);
    else {
      if (diz[k] === it[k]) esito.uiIdentiche.push(k);
      const a = segnaposto(it[k]).join(',');
      const b = segnaposto(diz[k]).join(',');
      if (a !== b) esito.uiSegnaposto.push(`${k}: [${a}] → [${b}]`);
    }
  }
  for (const k of Object.keys(diz)) if (!(k in it)) esito.uiExtra.push(k);

  /* Contenuti */
  const contenuti = await carica(`src/i18n/content/${lang}.ts`);
  const frasi = contenuti.frasi ?? {};
  const descrizioni = contenuti.descrizioni ?? {};
  for (const f of sorgente.frasi) {
    if (!(f in frasi) || !frasi[f]) esito.frasiMancanti.push(f);
    else if (frasi[f] === f) esito.frasiIdentiche.push(f);
  }
  for (const [id, testo] of Object.entries(sorgente.descrizioni)) {
    if (!(id in descrizioni) || !descrizioni[id]) esito.descMancanti.push(id);
    else if (descrizioni[id] === testo) esito.descIdentiche.push(id);
  }

  /* Routine */
  const routineFile = `src/i18n/content/routine.${lang}.ts`;
  if (existsSync(path.join(root, routineFile))) {
    try {
      const rout = await carica(routineFile);
      if (!rout || typeof rout !== 'object') {
        esito.routine = 'fallback IT';
      } else {
        const itFlat = appiattisci(routineItalian);
        const lgFlat = appiattisci(rout);
        let ident = 0;
        for (const [p, v] of itFlat) {
          if (!lgFlat.has(p)) esito.routineMancanti.push(p);
          else {
            const trad = lgFlat.get(p);
            if (trad === v) {
              ident++;
              esito.routineIdentiche.push(p);
            }
          }
        }
        esito.routine = `${itFlat.size - esito.routineMancanti.length}/${itFlat.size} (${ident} identiche)`;
      }
    } catch (e) {
      esito.routine = `errore: ${e.message}`;
    }
  }

  righe.push(esito);
  if (
    esito.uiMancanti.length ||
    esito.uiSegnaposto.length ||
    esito.frasiMancanti.length ||
    esito.descMancanti.length ||
    esito.routineMancanti.length ||
    esito.uiExtra.length ||
    (esito.routine !== '—' && esito.routine.startsWith('errore'))
  ) {
    problemi.push(lang);
  }
}

console.log('\nLingua | UI chiavi | UI identiche | Segnaposto | Frasi | Descrizioni | Routine');
console.log('-------|-----------|--------------|-------------|-------|-------------|------------------------------');
for (const e of righe) {
  const ui = `${chiaviIt.length - e.uiMancanti.length}/${chiaviIt.length}`;
  const fr = `${sorgente.frasi.length - e.frasiMancanti.length}/${sorgente.frasi.length}`;
  const de = `${Object.keys(sorgente.descrizioni).length - e.descMancanti.length}/${Object.keys(sorgente.descrizioni).length}`;
  console.log(`${e.lang.padEnd(6)} | ${ui.padEnd(9)} | ${String(e.uiIdentiche.length).padEnd(12)} | ${String(e.uiSegnaposto.length).padEnd(11)} | ${fr.padEnd(5)} | ${de.padEnd(11)} | ${e.routine}`);
}

for (const e of righe) {
  const voci = [];
  if (e.uiMancanti.length) voci.push(`  UI mancanti (${e.uiMancanti.length}): ${campione(e.uiMancanti, 20)}`);
  if (e.uiExtra.length) voci.push(`  UI extra (${e.uiExtra.length}): ${campione(e.uiExtra, 20)}`);
  if (e.uiSegnaposto.length) voci.push(`  Segnaposto diversi (${e.uiSegnaposto.length}): ${campione(e.uiSegnaposto, 12)}`);
  if (e.frasiMancanti.length) voci.push(`  Frasi mancanti (${e.frasiMancanti.length}): ${campione(e.frasiMancanti, 8)}`);
  if (e.descMancanti.length) voci.push(`  Descrizioni mancanti (${e.descMancanti.length}): ${campione(e.descMancanti, 8)}`);
  if (e.routineMancanti.length) voci.push(`  Routine mancanti (${e.routineMancanti.length}): ${campione(e.routineMancanti, 8)}`);
  if (voci.length) {
    console.log(`\n[${e.lang}]`);
    for (const v of voci) console.log(v);
  }
  if (verbose) {
    if (e.uiIdentiche.length) console.log(`  [${e.lang}] UI identiche all'italiano (${e.uiIdentiche.length}): ${campione(e.uiIdentiche, 40)}`);
    if (e.frasiIdentiche.length) console.log(`  [${e.lang}] Frasi identiche (${e.frasiIdentiche.length}): ${campione(e.frasiIdentiche, 40)}`);
    if (e.descIdentiche.length) console.log(`  [${e.lang}] Descrizioni identiche (${e.descIdentiche.length}): ${campione(e.descIdentiche, 20)}`);
    if (e.routineIdentiche.length) console.log(`  [${e.lang}] Routine identiche (${e.routineIdentiche.length}): ${campione(e.routineIdentiche, 30)}`);
  }
}

if (problemi.length) {
  console.log(`\nLingue con lacune: ${problemi.join(', ')}`);
  process.exitCode = 1;
} else {
  console.log('\nTutte le lingue verificate: nessuna lacuna strutturale.');
}
