#!/usr/bin/env node
/**
 * Prepara i file di partenza per le traduzioni dei contenuti:
 *  - src/i18n/content/frasi.<lang>.ts        (mappa frase canonica → traduzione, seed in italiano)
 *  - src/i18n/content/descrizioni.<lang>.ts  (mappa id fragranza → descrizione breve, seed in italiano)
 *  - src/i18n/content/<lang>.ts              (unione dei due, stabile)
 *
 * Uso: node scripts/prepara-traduzioni.mjs [--force]
 * Senza --force non sovrascrive file esistenti che contengono già traduzioni.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const force = process.argv.includes('--force');
const LINGUE = ['en', 'fr', 'es', 'de', 'pt', 'ar', 'ja', 'zh'];
const sorgente = JSON.parse(readFileSync(path.join(root, 'src/i18n/content/_sorgente.json'), 'utf8'));

function oggetto(prefisso, mappa, tipo) {
  const righe = Object.entries(mappa).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`);
  return `${prefisso}const ${tipo === 'frasi' ? 'frasi' : 'descrizioni'}: Record<string, string> = {\n${righe.join('\n')}\n};\n\nexport default ${tipo === 'frasi' ? 'frasi' : 'descrizioni'};\n`;
}

for (const lang of LINGUE) {
  const fileFrasi = path.join(root, `src/i18n/content/frasi.${lang}.ts`);
  const fileDesc = path.join(root, `src/i18n/content/descrizioni.${lang}.ts`);
  const fileUnione = path.join(root, `src/i18n/content/${lang}.ts`);

  if (force || !existsSync(fileFrasi)) {
    writeFileSync(fileFrasi, oggetto('', Object.fromEntries(sorgente.frasi.map((f) => [f, f])), 'frasi'), 'utf8');
  }
  if (force || !existsSync(fileDesc)) {
    writeFileSync(fileDesc, oggetto('', sorgente.descrizioni, 'descrizioni'), 'utf8');
  }
  const unione = `import type { ContenutiLingua } from './tipi';\nimport frasi from './frasi.${lang}';\nimport descrizioni from './descrizioni.${lang}';\n\nconst contenuti: ContenutiLingua = { frasi, descrizioni };\n\nexport default contenuti;\n`;
  writeFileSync(fileUnione, unione, 'utf8');
}
console.log(`Seed pronti per ${LINGUE.length} lingue (${sorgente.frasi.length} frasi, ${Object.keys(sorgente.descrizioni).length} descrizioni).`);
