/**
 * genera-dataset.mjs
 * Costruisce src/data/fragrances.json a partire dai file scripts/seed/parte-*.json.
 * Arricchisce ogni scheda con: formati/prezzi indicativi, metriche derivate,
 * guida d'uso, avvertenze, abbinamenti e 3 alternative di catalogo.
 * Uso: npm run genera-dati
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../src/data/fragrances.json');
const SEED_DIR = resolve(__dirname, 'seed');
const IMMAGINI = resolve(SEED_DIR, 'immagini.json');
const PUBLIC_DIR = resolve(__dirname, '../public');

const COLORI_FAMIGLIA = {
  Agrumata: '#B99A45',
  Floreale: '#C48B9F',
  Legnosa: '#8B6F52',
  Ambrata: '#B77A3E',
  Gourmand: '#A9744F',
  Aromatica: '#7F9273',
  Chypre: '#8A7B5C',
  Fougère: '#6F8A72',
  Acquatica: '#6C8EA3',
  Cuoiata: '#8C5B44',
  Muschiata: '#9C9488',
  Speziata: '#B36A4C',
};

export const FAMIGLIE = Object.keys(COLORI_FAMIGLIA);
export const CONCENTRAZIONI = ['Eau Fraîche', 'EDC', 'EDT', 'EDP', 'Parfum', 'Extrait', 'Olio', 'Body Mist'];
export const OCCASIONI = ['Quotidiano', 'Ufficio/Scuola', 'Sera/Eventi', 'Appuntamento', 'Sport/Palestra', 'Viaggio', 'Cerimonia'];
export const PUNTI = ['lati_collo', 'polsi', 'piega_gomito', 'centro_petto', 'nuca', 'dietro_orecchie', 'caviglie'];
export const GENERI = ['Unisex', 'Maschile', 'Femminile'];
export const TIPI_BRAND = ['Nicchia', 'Designer', 'Storico', 'Indie', 'Economico'];

const SCIA_PUNTI = { Intima: 1.8, Moderata: 2.9, Marcata: 3.8, Intensa: 4.6 };
const SPRUZZI_BASE = {
  'Eau Fraîche': 5,
  EDC: 4,
  EDT: 3,
  EDP: 2,
  Parfum: 2,
  Extrait: 1,
  Olio: 1,
  'Body Mist': 6,
};
const SCIA_ADJ = { Intima: 1, Moderata: 0, Marcata: -0.5, Intensa: -1 };
const CONTESTO_ADJ = { ufficio: -1, quotidiano: 0, sera: 1 };
const CLIMA_ADJ = { caldo: -1, mite: 0, freddo: 1 };

const LAYERING_FAMIGLIA = {
  Agrumata: ['Muschio bianco', 'Crema neutra idratante', 'Legni chiari (cedro, vetiver)'],
  Floreale: ['Muschio bianco', 'Vaniglia leggera', 'Legni cremosi (sandalo)'],
  Legnosa: ['Iris polveroso', 'Ambra grigia', 'Vaniglia bourbon'],
  Ambrata: ['Vaniglia bourbon', 'Legni speziati', 'Incenso o benzoino'],
  Gourmand: ['Vaniglia bourbon', 'Muschio bianco', 'Legni tostati (sandalo, cedro)'],
  Aromatica: ['Muschio bianco', 'Agrumi freschi', 'Vetiver'],
  Chypre: ['Patchouli', 'Rosa', 'Muschio bianco'],
  Fougère: ['Vaniglia bourbon', 'Lavanda', 'Legni secchi'],
  Acquatica: ['Muschio bianco', 'Agrumi freschi', 'Legno di cedro'],
  Cuoiata: ['Spezie dolci (cannella, cardamomo)', 'Legni scuri', 'Ambra'],
  Muschiata: ['Iso E Super', 'Ambra grigia', 'Floreali bianchi'],
  Speziata: ['Vaniglia', 'Legni scuri', 'Ambra'],
};

const STILI_FAMIGLIA = {
  Agrumata: ['Casual pulito', 'Smart casual', 'Elegante estivo'],
  Floreale: ['Elegante romantico', 'Smart casual', 'Casual pulito'],
  Legnosa: ['Sartoriale morbido', 'Smart casual', 'Cappotto e maglia'],
  Ambrata: ['Sartoriale serale', 'Elegante invernale', 'Total black'],
  Gourmand: ['Casual chic', 'Sera d’inverno', 'Streetwear curato'],
  Aromatica: ['Casual pulito', 'Sportivo urbano', 'Smart casual'],
  Chypre: ['Sartoriale elegante', 'Ufficio formale', 'Look retrò'],
  Fougère: ['Casual pulito', 'Smart casual', 'Serale rilassato'],
  Acquatica: ['Casual estivo', 'Sportivo pulito', 'Chinos e camicia'],
  Cuoiata: ['Biker / pelle', 'Sartoriale scuro', 'Serale rock-chic'],
  Muschiata: ['Minimal pulito', 'Casual chic', 'Loungewear curato'],
  Speziata: ['Sartoriale autunnale', 'Serale elegante', 'Casual di carattere'],
};

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const round1 = (n) => Math.round(n * 10) / 10;
const round05 = (n) => Math.round(n * 2) / 2;
const slugify = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

function fasciaDaPrezzo(p100) {
  if (p100 >= 180) return 'Lusso';
  if (p100 >= 100) return 'Designer';
  if (p100 >= 35) return 'Medio';
  return 'Economico';
}

function formatiDefault(spec, fascia) {
  if (spec.formati) return spec.formati;
  const p = spec.p100;
  const rows = [];
  const conc = spec.conc;
  if (conc === 'Body Mist') {
    rows.push({ formato_ml: 90, tipo: 'Retail', fascia_min: Math.round(p * 0.85), fascia_max: Math.round(p * 1.1), nota_canale: 'Boutique ufficiale / catena beauty' });
    rows.push({ formato_ml: 240, tipo: 'Retail', fascia_min: Math.round(p * 1.7), fascia_max: Math.round(p * 2.1), nota_canale: 'Formato famiglia / comparatore online' });
    return rows;
  }
  const add = (ml, mid, tipo, nota) => {
    const min = Math.max(2, Math.round(mid * 0.88));
    const max = Math.max(min + 1, Math.round(mid * 1.14));
    rows.push({ formato_ml: ml, tipo, fascia_min: min, fascia_max: max, nota_canale: nota });
  };
  add(2, Math.max(3, p * 0.035), 'Sample', 'Campioncino ufficiale / sample');
  add(5, Math.max(6, p * 0.075), 'Decant', 'Decant / sample da rivenditore specializzato');
  if (p >= 45) add(30, p * 0.48, 'Retail', 'Profumeria autorizzata / comparatore online');
  add(50, p * 0.7, 'Retail', 'Profumeria autorizzata / comparatore online');
  add(100, p, 'Retail', 'Profumeria autorizzata / comparatore online');
  if ((fascia === 'Lusso' || fascia === 'Designer') && ['EDC', 'EDT', 'EDP', 'Parfum'].includes(conc)) {
    add(100, p * 0.68, 'Tester', 'Tester senza scatola / rivenditore specializzato');
  }
  if ((fascia === 'Lusso' || fascia === 'Designer') && p >= 100 && ['EDC', 'EDT', 'EDP', 'Eau Fraîche'].includes(conc)) {
    add(200, p * 1.72, 'Retail', 'Formato famiglia / boutique ufficiale');
  }
  return rows;
}

function rangeSpruzzi(v) {
  const r = Math.round(v);
  if (r <= 1) return '1';
  if (r === 2) return '2';
  return `${Math.max(1, r - 1)}-${r}`;
}

function generaSpruzzi(spec) {
  const out = {};
  for (const contesto of ['ufficio', 'quotidiano', 'sera']) {
    for (const clima of ['caldo', 'mite', 'freddo']) {
      const v =
        SPRUZZI_BASE[spec.conc] +
        CONTESTO_ADJ[contesto] +
        CLIMA_ADJ[clima] +
        SCIA_ADJ[spec.scia] +
        (spec.spruzziAdj ?? 0);
      out[`${contesto}_${clima}`] = rangeSpruzzi(clamp(v, 1, 8));
    }
  }
  return out;
}

function generaAvvertenze(spec) {
  const flags = new Set(spec.flags ?? []);
  const list = [
    "Non strofinare i polsi dopo l'applicazione: l'attrito scalda la formula, altera le note di testa e accelerane l'evaporazione.",
  ];
  if (flags.has('foto') || flags.has('agrumi')) {
    list.push('Dopo lo spruzzo evita il sole diretto sulle zone scoperte: le note agrumate e alcuni oli possono favorire fotosensibilizzazione e macchie.');
  }
  if (flags.has('macchia')) {
    list.push('Attenzione a seta, lino, lana delicata e capi chiari: succhi colorati, resine e oli concentrati possono lasciare aloni; meglio sulla pelle coperta o dopo un test su un lembo nascosto.');
  }
  list.push('Evita pelle appena rasata, depilata, irritata o lesa: l’alcol può causare bruciore e arrossamento.');
  if (flags.has('intensa')) {
    list.push('Scia importante: in ambienti chiusi resta sulle dosi basse ed evita polsi e mani, a contatto con alimenti e viso.');
  }
  if (flags.has('dolce')) {
    list.push('Con caldo umido e in spazi piccoli riduci gli spruzzi: le note dolci saturano l’aria e diventano invadenti.');
  }
  list.push('Non nebulizzare su occhi, viso e mucose: applica solo su cute integra e asciutta.');
  for (const extra of spec.extraNon ?? []) list.push(extra);
  return list;
}

function generaNotaTessuti(spec) {
  const flags = new Set(spec.flags ?? []);
  if (flags.has('macchia')) {
    return 'Su seta, lino, lana delicata e capi chiari testa prima su un lembo nascosto e nebulizza a 20 cm: il succo può lasciare aloni. Su cotone e tessuti scuri il rischio è più basso.';
  }
  if (flags.has('intensa')) {
    return 'Sicuro su cotone e tessuti scuri; nebulizza a 20 cm e preferisci le zone coperte. Testa prima su seta o fibre chiare molto delicate.';
  }
  return 'Sicuro sulla maggior parte dei tessuti: nebulizza a 15–20 cm e testa prima su seta, lino o capi bianchi molto delicati.';
}

function main() {
  const files = readdirSync(SEED_DIR).filter((f) => /^parte-\d+\.json$/.test(f)).sort();
  const seed = files.flatMap((f) => JSON.parse(readFileSync(resolve(SEED_DIR, f), 'utf8')));
  console.log(`Seed caricati: ${seed.length} profumi da ${files.length} file`);

  // Manifest immagini reali (public/profumi/*.webp), una voce per id profumo.
  const immagini = existsSync(IMMAGINI) ? JSON.parse(readFileSync(IMMAGINI, 'utf8')) : {};

  // Validazione di base
  const ids = new Set();
  for (const s of seed) {
    for (const k of ['id', 'nome', 'brand', 'tipo', 'anno', 'naso', 'genere', 'conc', 'famiglia', 'sottofamiglia', 'descrizione', 'testa', 'cuore', 'fondo', 'accordi', 'stag', 'gn', 'long', 'scia', 'vers', 'qp', 'voto', 'pop', 'occasioni', 'punti']) {
      if (s[k] === undefined) throw new Error(`Campo mancante "${k}" in ${s.id ?? s.nome}`);
    }
    if (ids.has(s.id)) throw new Error(`ID duplicato: ${s.id}`);
    ids.add(s.id);
    if (!FAMIGLIE.includes(s.famiglia)) throw new Error(`Famiglia non valida in ${s.id}: ${s.famiglia}`);
    if (!CONCENTRAZIONI.includes(s.conc)) throw new Error(`Concentrazione non valida in ${s.id}: ${s.conc}`);
    if (!TIPI_BRAND.includes(s.tipo)) throw new Error(`Tipo brand non valido in ${s.id}: ${s.tipo}`);
    if (!GENERI.includes(s.genere)) throw new Error(`Genere non valido in ${s.id}: ${s.genere}`);
    for (const o of s.occasioni) if (!OCCASIONI.includes(o)) throw new Error(`Occasione non valida in ${s.id}: ${o}`);
    for (const p of s.punti) if (!PUNTI.includes(p)) throw new Error(`Punto non valido in ${s.id}: ${p}`);
  }
  for (const [id, img] of Object.entries(immagini)) {
    if (!ids.has(id)) throw new Error(`Immagine riferita a un profumo inesistente: ${id}`);
    if (!img.file || !existsSync(resolve(PUBLIC_DIR, img.file))) {
      throw new Error(`Immagine mancante per ${id}: public/${img.file}`);
    }
  }

  // Prima passata: schede complete tranne alternative
  const out = seed.map((s) => {
    const fascia = fasciaDaPrezzo(s.p100);
    const [lmin, lmax] = s.long;
    const avg = (lmin + lmax) / 2;
    const pLong = s.pLong ?? round1(clamp(1 + ((avg - 2) / 10) * 4, 1.2, 5));
    const pScia = s.pScia ?? SCIA_PUNTI[s.scia];
    const foto = immagini[s.id];
    return {
      id: s.id,
      nome: s.nome,
      brand: s.brand,
      tipo_brand: s.tipo,
      anno: s.anno,
      profumiere: s.naso,
      genere_percepito: s.genere,
      fascia_prezzo: fascia,
      concentrazione: s.conc,
      famiglia_principale: s.famiglia,
      sottofamiglia: s.sottofamiglia,
      descrizione_breve: s.descrizione,
      immagine: {
        url: foto ? './' + foto.file : (s.immagineUrl ?? ''),
        alt: foto?.alt ?? `Flacone ${s.nome} di ${s.brand}`,
        colore_accento: s.colore ?? COLORI_FAMIGLIA[s.famiglia],
      },
      piramide: { testa: s.testa, cuore: s.cuore, fondo: s.fondo },
      accordi_principali: s.accordi.map(([nome, peso]) => ({ nome, peso })),
      metriche: {
        longevita_ore_min: lmin,
        longevita_ore_max: lmax,
        punteggio_longevita: pLong,
        scia: s.scia,
        punteggio_scia: pScia,
        proiezione: s.proiezione ?? s.scia,
        versatilita: s.vers,
        rapporto_qualita_prezzo: s.qp,
        valutazione_media: s.voto,
      },
      stagioni: { primavera: s.stag[0], estate: s.stag[1], autunno: s.stag[2], inverno: s.stag[3] },
      giorno_vs_notte: { giorno: s.gn[0], notte: s.gn[1] },
      occasioni: s.occasioni,
      prezzi_formati: formatiDefault(s, fascia),
      guida_uso: {
        punti_consigliati: s.punti,
        spruzzi: generaSpruzzi(s),
        dove_non_metterlo: generaAvvertenze(s),
        note_tessuti: generaNotaTessuti(s),
      },
      abbinamenti: {
        stili_outfit: s.stili ?? STILI_FAMIGLIA[s.famiglia],
        note_layering: s.layering ?? LAYERING_FAMIGLIA[s.famiglia],
        alternative_id: [],
      },
      popolarita: s.pop,
      _meta: { p100: s.p100, stag: s.stag, flags: s.flags ?? [] },
    };
  });

  const byId = new Map(out.map((f) => [f.id, f]));
  const prezzoRif = (f) => {
    // €/ml medio del formato retail più grande disponibile (riferimento)
    const retail = f.prezzi_formati.filter((r) => ['Retail', 'Tester'].includes(r.tipo));
    const full = retail.filter((r) => r.tipo === 'Retail');
    const pool = full.length ? full : retail;
    const biggest = pool.reduce((a, b) => (b.formato_ml > a.formato_ml ? b : a));
    return (biggest.fascia_min + biggest.fascia_max) / 2 / biggest.formato_ml;
  };
  const prezzoPartenza = (f) => {
    const retail = f.prezzi_formati.filter((r) => r.tipo === 'Retail');
    const pool = retail.length ? retail : f.prezzi_formati;
    return Math.min(...pool.map((r) => r.fascia_min));
  };
  const mediaStagione = (f, key) => f.stagioni[key];
  const fasciaOrd = { Economico: 0, Medio: 1, Designer: 2, Lusso: 3 };

  for (const f of out) {
    const stessaFamiglia = out.filter((o) => o.id !== f.id && o.famiglia_principale === f.famiglia_principale);
    const scelte = [];
    const prendi = (cands) => {
      for (const c of cands) {
        if (!scelte.includes(c.id) && c.id !== f.id) {
          scelte.push(c.id);
          return c.id;
        }
      }
      return null;
    };
    // 1) alternativa più accessibile nella stessa famiglia
    const economiche = [...stessaFamiglia]
      .filter((o) => prezzoRif(o) < prezzoRif(f) * 0.92 || fasciaOrd[o.fascia_prezzo] < fasciaOrd[f.fascia_prezzo] || prezzoPartenza(o) < prezzoPartenza(f) * 0.85)
      .sort((a, b) => fasciaOrd[a.fascia_prezzo] - fasciaOrd[b.fascia_prezzo] || prezzoRif(a) - prezzoRif(b));
    const alt1 = prendi(economiche) ?? prendi([...out].filter((o) => o.fascia_prezzo === 'Economico').sort((a, b) => prezzoRif(a) - prezzoRif(b)));
    // 2) alternativa superiore / più intensa
    const superiori = [...stessaFamiglia]
      .filter((o) => o.metriche.punteggio_longevita > f.metriche.punteggio_longevita + 0.15 || fasciaOrd[o.fascia_prezzo] > fasciaOrd[f.fascia_prezzo] || o.metriche.punteggio_scia > f.metriche.punteggio_scia + 0.3)
      .sort((a, b) => fasciaOrd[b.fascia_prezzo] - fasciaOrd[a.fascia_prezzo] || b.metriche.punteggio_longevita - a.metriche.punteggio_longevita);
    const alt2 = prendi(superiori) ?? prendi([...stessaFamiglia].sort((a, b) => b.metriche.punteggio_longevita - a.metriche.punteggio_longevita));
    // 3) variante stagionale (dove il profumo attuale è più debole)
    const stagKeys = ['primavera', 'estate', 'autunno', 'inverno'];
    const debole = [...stagKeys].sort((a, b) => mediaStagione(f, a) - mediaStagione(f, b))[0];
    const varianti = [...stessaFamiglia]
      .filter((o) => !scelte.includes(o.id))
      .sort((a, b) => mediaStagione(b, debole) - mediaStagione(a, debole));
    let alt3 = prendi(varianti);
    if (scelte.length < 3) prendi([...out].sort((a, b) => Math.abs(a.popolarita - f.popolarita) - Math.abs(b.popolarita - f.popolarita)));
    if (scelte.length < 3) prendi([...out].sort((a, b) => a.id.localeCompare(b.id)));
    f.abbinamenti.alternative_id = scelte.slice(0, 3);
    f._meta.debole = debole;
  }

  // Pulizia meta + ordinamento stabile per popolarità decrescente
  const finale = out
    .map(({ _meta, ...rest }) => rest)
    .sort((a, b) => a.brand.localeCompare(b.brand, 'it') || a.nome.localeCompare(b.nome, 'it'));

  // Controlli finali
  for (const f of finale) {
    if (f.abbinamenti.alternative_id.length !== 3) throw new Error(`Alternative mancanti per ${f.id}`);
    for (const id of f.abbinamenti.alternative_id) if (!byId.has(id)) throw new Error(`Alternativa inesistente ${id}`);
  }

  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(finale, null, 2) + '\n', 'utf8');

  const conta = (key) => {
    const m = {};
    for (const f of finale) m[f[key]] = (m[f[key]] ?? 0) + 1;
    return m;
  };
  console.log(`Scritti ${finale.length} profumi in ${OUT}`);
  console.log(`Immagini collegate: ${finale.filter((f) => f.immagine.url).length}/${finale.length} (manifest: ${Object.keys(immagini).length} voci)`);
  console.log('Fasce:', conta('fascia_prezzo'));
  console.log('Famiglie:', conta('famiglia_principale'));
  console.log('Concentrazioni:', conta('concentrazione'));
  console.log('Tipi brand:', conta('tipo_brand'));
  console.log('Brand unici:', new Set(finale.map((f) => f.brand)).size, '| Profumieri unici:', new Set(finale.map((f) => f.profumiere)).size);
}

main();
