import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const sorgente = JSON.parse(readFileSync(path.join(root, 'src/i18n/content/_sorgente.json'), 'utf8'));
const set = new Set(sorgente.frasi);
function files(dir, acc = []) {
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) files(p, acc);
    else if (/\.(tsx?|mjs)$/.test(f)) acc.push(p);
  }
  return acc;
}
const mancanti = new Map();
for (const file of files(path.join(root, 'src'))) {
  if (file.includes(`${path.sep}i18n${path.sep}content`)) continue;
  if (file.includes(`${path.sep}i18n${path.sep}locales`)) continue;
  const testo = readFileSync(file, 'utf8');
  for (const m of testo.matchAll(/\btl\(\s*(['"])((?:\\.|(?!\1).)+)\1\s*\)/g)) {
    const s = m[2].replace(/\\'/g, "'");
    if (!set.has(s)) {
      if (!mancanti.has(s)) mancanti.set(s, path.relative(root, file));
    }
  }
}
if (!mancanti.size) console.log('Tutte le frasi tl() letterali sono in _sorgente.json.');
else {
  console.log(`Frasi tl() letterali NON in _sorgente.json (${mancanti.size}):`);
  for (const [s, f] of mancanti) console.log(`  ${JSON.stringify(s)}  (${f})`);
}
