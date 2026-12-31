#!/usr/bin/env node
/**
 * Controlla che ogni chiamata t('chiave') nei sorgenti esista nel dizionario italiano
 * e segnala le chiavi definite ma non usate (informativo).
 * Uso: node scripts/controlla-chiavi.mjs
 */
import { buildSync } from 'esbuild';
import { mkdtempSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const tmp = mkdtempSync(path.join(tmpdir(), 'sillage-chiavi-'));
const out = path.join(tmp, 'it.mjs');
buildSync({
  entryPoints: [path.join(root, 'src/i18n/locales/it/index.ts')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: out,
  logLevel: 'silent',
});
const it = (await import(pathToFileURL(out).href)).default;

function files(dir, acc = []) {
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) files(p, acc);
    else if (/\.(tsx?|mjs)$/.test(f)) acc.push(p);
  }
  return acc;
}

const usate = new Map();
const dinamiche = [];
for (const file of files(path.join(root, 'src'))) {
  if (file.includes(`${path.sep}i18n${path.sep}locales`)) continue;
  const testo = readFileSync(file, 'utf8');
  for (const m of testo.matchAll(/\bt\(\s*'([^']+)'/g)) {
    const k = m[1];
    if (!usate.has(k)) usate.set(k, file);
  }
  for (const m of testo.matchAll(/\bt\(\s*`([^`]+)`/g)) {
    dinamiche.push(`${path.relative(root, file)}: ${m[1]}`);
  }
}

const chiavi = Object.keys(it);
const chiaviSet = new Set(chiavi);
function esiste(k) {
  if (chiaviSet.has(k)) return true;
  if (chiaviSet.has(`${k}_one`) || chiaviSet.has(`${k}_other`)) return true;
  return false;
}

const mancanti = [];
for (const [k] of usate) if (!esiste(k)) mancanti.push(k);

const usateBase = new Set([...usate.keys()].map((k) => k.replace(/_(one|other)$/, '')));
const inutilizzate = chiavi.filter((k) => {
  const base = k.replace(/_(one|other)$/, '');
  return !usateBase.has(base) && !usateBase.has(k);
});

console.log(`Chiavi IT: ${chiavi.length}`);
console.log(`Chiamate t('...') statiche: ${usate.size}`);
if (mancanti.length) {
  console.log(`\nMANCANTI (${mancanti.length}):`);
  for (const k of mancanti) console.log(`  ${k}  (${path.relative(root, usate.get(k))})`);
} else {
  console.log('Nessuna chiave mancante.');
}
if (dinamiche.length) {
  console.log(`\nChiamate dinamiche (${dinamiche.length}):`);
  for (const d of dinamiche) console.log(`  ${d}`);
}
if (inutilizzate.length) {
  console.log(`\nDefinite ma non referenziate staticamente (${inutilizzate.length}): ${inutilizzate.join(', ')}`);
}
