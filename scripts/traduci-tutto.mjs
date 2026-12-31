#!/usr/bin/env node
/**
 * Traduce in modo assistito (build-time, una tantum) i contenuti del sito
 * nelle lingue diverse dall'italiano e scrive i file statici in src/i18n/.
 *
 * Uso: node scripts/traduci-tutto.mjs --lang=en [--solo=ui|frasi|desc|routine]
 * Non fa chiamate a runtime: genera solo file .ts statici.
 */
import { buildSync } from 'esbuild';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const args = process.argv.slice(2);
const lang = (args.find((a) => a.startsWith('--lang=')) ?? '').split('=')[1];
const solo = (args.find((a) => a.startsWith('--solo=')) ?? '').split('=')[1] ?? 'tutto';
if (!lang) {
  console.error('Specificare --lang=xx');
  process.exit(1);
}

const CODICE_GOOGLE = { en: 'en', fr: 'fr', es: 'es', de: 'de', pt: 'pt', ar: 'ar', ja: 'ja', zh: 'zh-CN' };
const tl = CODICE_GOOGLE[lang];
if (!tl) {
  console.error('Lingua non supportata: ' + lang);
  process.exit(1);
}

/* ------------------------------------------------------------------ */
/* Client di traduzione con protezione dei segnaposto e retry          */
/* ------------------------------------------------------------------ */

const cache = new Map();
const attesa = (ms) => new Promise((r) => setTimeout(r, ms));

function proteggi(testo) {
  const segnaposto = [];
  const protetto = testo.replace(/\{(\w+)\}/g, (_, nome) => {
    segnaposto.push(nome);
    return `ZQX${segnaposto.length - 1}XQZ`;
  });
  const spaziInizio = protetto.match(/^\s*/)[0];
  const spaziFine = protetto.match(/\s*$/)[0];
  return { nucleo: protetto.trim(), segnaposto, spaziInizio, spaziFine };
}

function ripristina(tradotto, info) {
  let out = tradotto;
  info.segnaposto.forEach((nome, i) => {
    out = out.replace(new RegExp(`ZQX\\s*${i}\\s*XQZ`, 'gi'), `{${nome}}`);
  });
  // Se qualche segnaposto è andato perso o è stato alterato, torna all'originale.
  for (const nome of info.segnaposto) if (!out.includes(`{${nome}}`)) return null;
  return info.spaziInizio + out + info.spaziFine;
}

async function traduciBatch(testi) {
  const base = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=it&tl=${encodeURIComponent(tl)}`;
  const url = base + testi.map((q) => '&q=' + encodeURIComponent(q)).join('');
  for (let tentativo = 0; tentativo < 6; tentativo++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (res.status === 429 || res.status >= 500) {
        await attesa(800 * (tentativo + 1));
        continue;
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const dati = await res.json();
      if (Array.isArray(dati) && Array.isArray(dati[0])) return dati.map((d) => d[0]);
      if (Array.isArray(dati)) return dati.map((d) => (typeof d === 'string' ? d : d?.[0] ?? ''));
      throw new Error('Risposta inattesa');
    } catch (e) {
      if (tentativo === 5) throw e;
      await attesa(800 * (tentativo + 1));
    }
  }
  throw new Error('Batch fallito');
}

/** Traduce una lista di stringhe; restituisce array allineato. */
async function traduciLista(lista, etichetta) {
  const risultati = new Array(lista.length).fill(null);
  const daFare = [];
  lista.forEach((testo, i) => {
    if (typeof testo !== 'string' || !testo.trim()) {
      risultati[i] = testo;
      return;
    }
    if (cache.has(testo)) {
      risultati[i] = cache.get(testo);
      return;
    }
    const info = proteggi(testo);
    if (!info.nucleo) {
      risultati[i] = testo;
      return;
    }
    daFare.push({ i, info, originale: testo });
  });

  let fatti = 0;
  const dimBatch = 24;
  for (let start = 0; start < daFare.length; start += dimBatch) {
    const gruppo = daFare.slice(start, start + dimBatch);
    let tradotti;
    try {
      tradotti = await traduciBatch(gruppo.map((g) => g.info.nucleo));
    } catch (e) {
      // Ripiego: uno alla volta
      tradotti = [];
      for (const g of gruppo) {
        try {
          tradotti.push((await traduciBatch([g.info.nucleo]))[0]);
        } catch {
          tradotti.push(null);
        }
        await attesa(250);
      }
    }
    gruppo.forEach((g, j) => {
      const t = tradotti[j];
      const val = typeof t === 'string' ? ripristina(t, g.info) : null;
      risultati[g.i] = val ?? g.originale;
      cache.set(g.originale, risultati[g.i]);
    });
    fatti += gruppo.length;
    if (fatti % 240 === 0 || start + dimBatch >= daFare.length) {
      console.log(`  [${lang}/${etichetta}] ${fatti}/${daFare.length}`);
    }
    await attesa(120);
  }
  return risultati;
}

/** Correzioni manuali per termini che il traduttore automatico rende male. */
const CORREZIONI_UI = {
  en: { 'nav.calcolatore': 'Spray Calculator', 'calc.titoloDocumento': 'Spray Calculator - Sillage', 'calc.titoloPrima': 'Spray', 'calc.titoloEnfasi': 'calculator', 'lingua.etichetta': 'Language', 'brand.sottotitolo': 'Perfume Atlas' },
  fr: { 'nav.calcolatore': 'Calculateur de vaporisations', 'calc.titoloDocumento': 'Calculateur de vaporisations - Sillage', 'calc.titoloPrima': 'Calculateur de', 'calc.titoloEnfasi': 'vaporisations', 'lingua.etichetta': 'Langue', 'brand.sottotitolo': 'Atlas du parfum' },
  es: { 'nav.calcolatore': 'Calculadora de pulverizaciones', 'calc.titoloDocumento': 'Calculadora de pulverizaciones - Sillage', 'calc.titoloPrima': 'Calculadora de', 'calc.titoloEnfasi': 'pulverizaciones', 'lingua.etichetta': 'Idioma', 'brand.sottotitolo': 'Atlas del perfume' },
  de: { 'nav.calcolatore': 'Sprühstöße-Rechner', 'calc.titoloDocumento': 'Sprühstöße-Rechner - Sillage', 'calc.titoloPrima': 'Rechner für', 'calc.titoloEnfasi': 'Sprühstöße', 'lingua.etichetta': 'Sprache', 'brand.sottotitolo': 'Atlas des Parfums' },
  pt: { 'nav.calcolatore': 'Calculadora de borrifadas', 'calc.titoloDocumento': 'Calculadora de borrifadas - Sillage', 'calc.titoloPrima': 'Calculadora de', 'calc.titoloEnfasi': 'borrifadas', 'lingua.etichetta': 'Idioma', 'brand.sottotitolo': 'Atlas do Perfume' },
  ar: { 'nav.calcolatore': 'حاسبة الرشات', 'calc.titoloDocumento': 'حاسبة الرشات - Sillage', 'calc.titoloPrima': 'حاسبة', 'calc.titoloEnfasi': 'الرشات', 'lingua.etichetta': 'اللغة', 'brand.sottotitolo': 'أطلس العطر' },
  ja: { 'nav.calcolatore': 'スプレー計算機', 'calc.titoloDocumento': 'スプレー計算機 - Sillage', 'calc.titoloPrima': 'スプレー', 'calc.titoloEnfasi': '計算機', 'lingua.etichetta': '言語', 'brand.sottotitolo': '香水のアトラス' },
  zh: { 'nav.calcolatore': '喷洒计算器', 'calc.titoloDocumento': '喷洒计算器 - Sillage', 'calc.titoloPrima': '喷洒', 'calc.titoloEnfasi': '计算器', 'lingua.etichetta': '语言', 'brand.sottotitolo': '香水图鉴' },
};

/* ------------------------------------------------------------------ */
/* Estrazione coppie da un file TS tipo Record<string, string>         */
/* ------------------------------------------------------------------ */

function leggiMappa(file) {
  const testo = readFileSync(file, 'utf8');
  const mappa = {};
  for (const m of testo.matchAll(/^\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')\s*:\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')\s*,?\s*$/gm)) {
    try {
      const k = eval(m[1]);
      const v = eval(m[2]);
      mappa[k] = v;
    } catch {
      /* riga non valida */
    }
  }
  return mappa;
}

function scriviMappa(file, nomeVar, mappa, intestazione = '') {
  const righe = Object.entries(mappa).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`);
  writeFileSync(file, `${intestazione}const ${nomeVar}: Record<string, string> = {\n${righe.join('\n')}\n};\n\nexport default ${nomeVar};\n`, 'utf8');
}

/* ------------------------------------------------------------------ */
/* Caricamento dizionario italiano                                     */
/* ------------------------------------------------------------------ */

async function caricaIt() {
  const tmp = mkdtempSync(path.join(tmpdir(), 'sillage-tr-'));
  const out = path.join(tmp, 'it.mjs');
  buildSync({
    entryPoints: [path.join(root, 'src/i18n/locales/it/index.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: out,
    logLevel: 'silent',
  });
  return (await import(pathToFileURL(out).href)).default;
}

/* ------------------------------------------------------------------ */
/* 1. Dizionario UI                                                    */
/* ------------------------------------------------------------------ */

if (solo === 'tutto' || solo === 'ui') {
  const it = await caricaIt();
  const target = path.join(root, `src/i18n/locales/${lang}.ts`);
  const esistenti = existsSync(target) ? leggiMappa(target) : {};
  const chiavi = Object.keys(it);
  const daTradurre = chiavi.map((k) => (esistenti[k] && esistenti[k] !== it[k] ? esistenti[k] : it[k]));
  console.log(`UI ${lang}: ${chiavi.length} chiavi`);
  const tradotti = await traduciLista(daTradurre, 'ui');
  const mappa = {};
  chiavi.forEach((k, i) => {
    const corretta = CORREZIONI_UI[lang]?.[k];
    mappa[k] = corretta ?? (it[k] === '' ? '' : (tradotti[i] ?? it[k]));
  });
  scriviMappa(
    target,
    'dizionario',
    mappa,
    `import type { Chiavi } from './it';\n\nconst dizionario: Partial<Record<Chiavi, string>> = {\n`,
  );
  // Riscrittura con intestazione corretta (il tipo Partial<Record<Chiavi,string>>)
  const corpo = Object.entries(mappa).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n');
  writeFileSync(
    target,
    `import type { Chiavi } from './it';\n\nconst dizionario: Partial<Record<Chiavi, string>> = {\n${corpo}\n};\n\nexport default dizionario;\n`,
    'utf8',
  );
  console.log(`UI ${lang}: scritto ${target}`);
}

/* ------------------------------------------------------------------ */
/* 2. Frasi canoniche e descrizioni                                    */
/* ------------------------------------------------------------------ */

if (solo === 'tutto' || solo === 'frasi' || solo === 'desc') {
  const sorgente = JSON.parse(readFileSync(path.join(root, 'src/i18n/content/_sorgente.json'), 'utf8'));

  if (solo === 'tutto' || solo === 'frasi') {
    const file = path.join(root, `src/i18n/content/frasi.${lang}.ts`);
    const esistenti = existsSync(file) ? leggiMappa(file) : {};
    const chiavi = sorgente.frasi;
    const daTradurre = chiavi.map((k) => {
      const v = esistenti[k];
      return v && v !== k ? null : k;
    });
    console.log(`Frasi ${lang}: ${chiavi.length}`);
    const tradotti = await traduciLista(daTradurre, 'frasi');
    const mappa = {};
    chiavi.forEach((k, i) => (mappa[k] = tradotti[i] || esistenti[k] || k));
    scriviMappa(file, 'frasi', mappa);
    console.log(`Frasi ${lang}: scritto ${file}`);
  }

  if (solo === 'tutto' || solo === 'desc') {
    const file = path.join(root, `src/i18n/content/descrizioni.${lang}.ts`);
    const esistenti = existsSync(file) ? leggiMappa(file) : {};
    const chiavi = Object.keys(sorgente.descrizioni);
    const daTradurre = chiavi.map((k) => {
      const v = esistenti[k];
      return v && v !== sorgente.descrizioni[k] ? null : sorgente.descrizioni[k];
    });
    console.log(`Descrizioni ${lang}: ${chiavi.length}`);
    const tradotti = await traduciLista(daTradurre, 'desc');
    const mappa = {};
    chiavi.forEach((k, i) => (mappa[k] = tradotti[i] || esistenti[k] || sorgente.descrizioni[k]));
    scriviMappa(file, 'descrizioni', mappa);
    console.log(`Descrizioni ${lang}: scritto ${file}`);
  }
}

/* ------------------------------------------------------------------ */
/* 3. Contenuti Routine                                                */
/* ------------------------------------------------------------------ */

if (solo === 'tutto' || solo === 'routine') {
  const tmp = mkdtempSync(path.join(tmpdir(), 'sillage-rt-'));
  const out = path.join(tmp, 'routine.mjs');
  buildSync({
    entryPoints: [path.join(root, 'src/data/routine.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: out,
    logLevel: 'silent',
  });
  const modulo = await import(pathToFileURL(out).href);
  const ROUTINE_IT = modulo.ROUTINE_IT ?? modulo.default?.ROUTINE_IT ?? modulo.default;

  const daTradurre = [];
  const percorsi = [];
  const èFissa = (percorso) => {
    const ultimo = percorso[percorso.length - 1];
    if (ultimo === 'id' || ultimo === 'conc') return true;
    // In matriceMomento il campo "contesto" è un valore canonico mostrato via tl().
    return ultimo === 'contesto' && percorso.includes('matriceMomento');
  };
  function raccogli(valore, percorso) {
    if (typeof valore === 'string') {
      daTradurre.push(valore);
      percorsi.push(percorso.slice());
    } else if (Array.isArray(valore)) {
      valore.forEach((v, i) => raccogli(v, [...percorso, i]));
    } else if (valore && typeof valore === 'object') {
      for (const [k, v] of Object.entries(valore)) raccogli(v, [...percorso, k]);
    }
  }
  raccogli(ROUTINE_IT, []);
  const indiciFissi = percorsi.map((p) => èFissa(p));
  const listaDaTradurre = daTradurre.map((v, i) => (indiciFissi[i] ? null : v));
  console.log(`Routine ${lang}: ${listaDaTradurre.filter((v) => v !== null).length} stringhe`);

  const tradotti = await traduciLista(listaDaTradurre, 'routine');
  let idx = 0;
  function ricostruisci(valore, percorso) {
    if (typeof valore === 'string') {
      const mio = idx++;
      return èFissa(percorso) ? valore : (tradotti[mio] ?? valore);
    }
    if (Array.isArray(valore)) return valore.map((v, i) => ricostruisci(v, [...percorso, i]));
    if (valore && typeof valore === 'object') {
      const o = {};
      for (const [k, v] of Object.entries(valore)) o[k] = ricostruisci(v, [...percorso, k]);
      return o;
    }
    return valore;
  }
  const tradotto = ricostruisci(ROUTINE_IT, []);
  const file = path.join(root, `src/i18n/content/routine.${lang}.ts`);
  const contenuto = `import type { ContenutiRoutine } from '../../data/routine';\n\nconst routine: ContenutiRoutine = ${JSON.stringify(tradotto, null, 2)};\n\nexport default routine;\n`;
  writeFileSync(file, contenuto, 'utf8');
  console.log(`Routine ${lang}: scritto ${file}`);
}
