#!/usr/bin/env node
/**
 * Sillage — importazione profumi da CSV o JSON nel dataset del catalogo.
 *
 * Uso:
 *   node scripts/import-fragrances.mjs --file <file.csv|file.json> [--out <fragrances.json>] [--sovrascrivi]
 *
 * Riutilizza lo stesso motore di normalizzazione dell'import in-app
 * (`src/lib/importer.ts`), compilato al volo con esbuild e caricato come modulo ESM.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(SCRIPT_DIR, '..');
const IMPORTER_PATH = path.join(PROJECT_ROOT, 'src', 'lib', 'importer.ts');
const OUT_DEFAULT = path.join(PROJECT_ROOT, 'src', 'data', 'fragrances.json');

const AIUTO = `
Sillage — importazione profumi nel catalogo

Uso:
  node scripts/import-fragrances.mjs --file <file> [opzioni]
  npm run importa -- --file <file> [opzioni]

Opzioni:
  -f, --file <file>    File CSV o JSON da importare (obbligatorio)
  -o, --out <file>     File JSON di destinazione (default: src/data/fragrances.json)
      --sovrascrivi    Sostituisce i profumi con lo stesso id invece di saltarli
  -h, --aiuto          Mostra questa guida

Formati:
  CSV   Separatore di colonna ";", elenchi separati da "|". Intestazioni = colonne del modello
        scaricabile dall'app (Collezione → Strumenti e import → Scarica modello CSV).
  JSON  Array di oggetti profumo (schema completo o ridotto: bastano nome, brand,
        famiglia_principale, concentrazione, note e almeno un prezzo/nota).
        Sono accettati anche { "profumi": [...] } e l'output di "Esporta profumi importati".

Esempi:
  node scripts/import-fragrances.mjs --file scripts/esempi/import-esempio.csv
  node scripts/import-fragrances.mjs --file scripts/esempi/import-esempio.json --sovrascrivi
  npm run importa -- --file miei-profumi.csv --out src/data/fragrances.json
`.trimStart();

/* ------------------------------------------------------------------ */
/* Argomenti                                                           */
/* ------------------------------------------------------------------ */

function leggiArgomenti(argv) {
  const opts = { file: '', out: OUT_DEFAULT, sovrascrivi: false, aiuto: false, errore: '' };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--file' || a === '-f') {
      opts.file = argv[i + 1] ?? '';
      i += 1;
    } else if (a.startsWith('--file=')) {
      opts.file = a.slice('--file='.length);
    } else if (a === '--out' || a === '-o') {
      opts.out = argv[i + 1] ?? '';
      i += 1;
    } else if (a.startsWith('--out=')) {
      opts.out = a.slice('--out='.length);
    } else if (a === '--sovrascrivi' || a === '--overwrite') {
      opts.sovrascrivi = true;
    } else if (a === '--aiuto' || a === '--help' || a === '-h') {
      opts.aiuto = true;
    } else if (!a.startsWith('-') && !opts.file) {
      opts.file = a;
    } else {
      opts.errore = `Argomento non riconosciuto: ${a}`;
    }
  }
  return opts;
}

/* ------------------------------------------------------------------ */
/* Caricamento del motore di importazione                              */
/* ------------------------------------------------------------------ */

async function caricaMotore() {
  const risultato = await build({
    entryPoints: [IMPORTER_PATH],
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: 'node18',
    write: false,
    logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  const codice = risultato.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(codice, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

/* ------------------------------------------------------------------ */
/* Utilità                                                             */
/* ------------------------------------------------------------------ */

function formatoDaFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.json') return 'json';
  if (ext === '.csv') return 'csv';
  return 'auto';
}

function leggiCatalogo(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  if (!raw.trim()) return [];
  let dati;
  try {
    dati = JSON.parse(raw);
  } catch (err) {
    throw new Error(`Il file di destinazione non è un JSON valido: ${path.relative(process.cwd(), filePath)} (${err.message})`);
  }
  if (!Array.isArray(dati)) {
    throw new Error(`Il file di destinazione deve contenere un array di profumi: ${path.relative(process.cwd(), filePath)}`);
  }
  return dati;
}

function rel(p) {
  return path.relative(process.cwd(), p) || p;
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

async function main() {
  const opts = leggiArgomenti(process.argv.slice(2));

  if (opts.aiuto) {
    process.stdout.write(AIUTO);
    return;
  }
  if (opts.errore) {
    console.error(`✖ ${opts.errore}\n`);
    process.stderr.write(AIUTO);
    process.exitCode = 1;
    return;
  }
  if (!opts.file) {
    console.error('✖ Manca il file da importare (--file <file.csv|file.json>).\n');
    process.stderr.write(AIUTO);
    process.exitCode = 1;
    return;
  }

  const fileInput = path.resolve(process.cwd(), opts.file);
  const fileOut = path.resolve(process.cwd(), opts.out);

  if (!fs.existsSync(fileInput)) {
    console.error(`✖ File non trovato: ${fileInput}`);
    process.exitCode = 1;
    return;
  }

  let esistenti;
  try {
    esistenti = leggiCatalogo(fileOut);
  } catch (err) {
    console.error(`✖ ${err.message}`);
    process.exitCode = 1;
    return;
  }

  let importaDaTesto;
  try {
    const mod = await caricaMotore();
    importaDaTesto = mod.importaDaTesto ?? mod.default?.importaDaTesto;
  } catch (err) {
    console.error(`✖ Impossibile caricare il motore di importazione: ${err.message}`);
    process.exitCode = 1;
    return;
  }
  if (typeof importaDaTesto !== 'function') {
    console.error('✖ Il motore di importazione non espone importaDaTesto.');
    process.exitCode = 1;
    return;
  }

  const testo = fs.readFileSync(fileInput, 'utf8').replace(/^\uFEFF/, '');
  const formato = formatoDaFile(fileInput);

  console.log('Sillage — importazione profumi');
  console.log(`  File di input : ${rel(fileInput)} (${formato})`);
  console.log(`  Catalogo      : ${rel(fileOut)} (${esistenti.length} profumi esistenti)`);
  console.log('');

  let risultato;
  try {
    risultato = importaDaTesto(testo, formato, esistenti, { rinominaDuplicati: false });
  } catch (err) {
    console.error(`✖ ${err.message}`);
    process.exitCode = 1;
    return;
  }

  const indicePerId = new Map(esistenti.map((f, i) => [f.id, i]));
  const finali = [...esistenti];
  let aggiunti = 0;
  let sostituiti = 0;
  let saltati = 0;

  for (const nuovo of risultato.profumi) {
    if (indicePerId.has(nuovo.id)) {
      if (opts.sovrascrivi) {
        finali[indicePerId.get(nuovo.id)] = nuovo;
        sostituiti += 1;
        console.log(`  ~ sostituito  ${nuovo.id} — ${nuovo.brand} · ${nuovo.nome}`);
      } else {
        saltati += 1;
        console.log(`  = saltato     ${nuovo.id} — id già presente (usa --sovrascrivi per sostituirlo)`);
      }
    } else {
      indicePerId.set(nuovo.id, finali.length);
      finali.push(nuovo);
      aggiunti += 1;
      console.log(`  + aggiunto    ${nuovo.id} — ${nuovo.brand} · ${nuovo.nome}`);
    }
  }

  if (risultato.avvisi.length) {
    console.log(`\nAvvisi (${risultato.avvisi.length}):`);
    for (const a of risultato.avvisi) console.log(`  ! ${a}`);
  }
  if (risultato.errori.length) {
    console.log(`\nErrori (${risultato.errori.length}):`);
    for (const e of risultato.errori) console.log(`  ✖ ${e}`);
  }

  const scritti = aggiunti + sostituiti;
  if (scritti > 0) {
    fs.mkdirSync(path.dirname(fileOut), { recursive: true });
    fs.writeFileSync(fileOut, `${JSON.stringify(finali, null, 2)}\n`, 'utf8');
  }

  console.log('');
  console.log(
    `Riepilogo: ${aggiunti} aggiunti, ${sostituiti} sostituiti, ${saltati} saltati, ${risultato.errori.length} errori, ${risultato.avvisi.length} avvisi.`,
  );
  if (scritti > 0) {
    console.log(`Scritto ${rel(fileOut)} — ${finali.length} profumi totali.`);
  } else {
    console.log('Nessuna modifica scritta nel catalogo.');
  }

  if (risultato.errori.length > 0 && scritti === 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(`✖ Errore imprevisto: ${err?.stack ?? err}`);
  process.exitCode = 1;
});
