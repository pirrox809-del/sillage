import type {
  Concentrazione,
  Famiglia,
  Fragrance,
  Genere,
  Occasione,
  PrezzoFormato,
  PuntoCorpo,
  Scia,
  TipoBrand,
} from '../types/fragrance';
import {
  FAMIGLIE_INFO,
  FASCE_ORDER,
  OCCASIONI,
  PUNTI_CORPO,
  SCIA_PUNTI,
  TIPI_BRAND,
} from '../data/metadati';
import { clamp, normalizza } from './utils';
import { t } from '../i18n';

/* ------------------------------------------------------------------ */
/* Utilità di parsing                                                  */
/* ------------------------------------------------------------------ */

function slugify(s: string): string {
  return normalizza(s).replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function num(v: unknown): number | undefined {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string') {
    const s = v.replace(/€/g, '').replace(/\s/g, '').replace(',', '.');
    if (!s) return undefined;
    const n = Number(s);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function testo(v: unknown): string {
  if (v === null || v === undefined) return '';
  return String(v).trim();
}

function splitLista(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => testo(x)).filter(Boolean);
  if (typeof v === 'string') {
    return v
      .split(/[|;]/)
      .map((x) => x.trim())
      .filter(Boolean);
  }
  return [];
}

function chiaveNormalizzata(k: string): string {
  return normalizza(k).replace(/[\s_-]+/g, '');
}

function creaGetter(rec: Record<string, unknown>) {
  const mappa = new Map<string, unknown>();
  for (const [k, v] of Object.entries(rec)) mappa.set(chiaveNormalizzata(k), v);
  return (...nomi: string[]): unknown => {
    for (const n of nomi) {
      const k = chiaveNormalizzata(n);
      if (mappa.has(k) && mappa.get(k) !== '' && mappa.get(k) !== undefined && mappa.get(k) !== null) {
        return mappa.get(k);
      }
    }
    return undefined;
  };
}

/* ------------------------------------------------------------------ */
/* Parser CSV (RFC 4180-like, con rilevamento delimitatore)             */
/* ------------------------------------------------------------------ */

export function rilevaDelimitatore(testo: string): string {
  const primaRiga = (testo.split(/\r?\n/).find((r) => r.trim().length > 0) ?? '').slice(0, 4000);
  const candidati = [',', ';', '\t'];
  let migliore = ',';
  let massimo = 0;
  for (const c of candidati) {
    let conteggio = 0;
    let dentroVirgolette = false;
    for (let i = 0; i < primaRiga.length; i++) {
      const ch = primaRiga[i];
      if (ch === '"') dentroVirgolette = !dentroVirgolette;
      else if (ch === c && !dentroVirgolette) conteggio++;
    }
    if (conteggio > massimo) {
      massimo = conteggio;
      migliore = c;
    }
  }
  return migliore;
}

export function parseCSV(testoGrezzo: string, delimitatore?: string): Record<string, string>[] {
  const testoPulito = testoGrezzo.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const delim = delimitatore ?? rilevaDelimitatore(testoPulito);
  const righe: string[][] = [];
  let riga: string[] = [];
  let cella = '';
  let dentroVirgolette = false;

  for (let i = 0; i < testoPulito.length; i++) {
    const ch = testoPulito[i]!;
    if (dentroVirgolette) {
      if (ch === '"') {
        if (testoPulito[i + 1] === '"') {
          cella += '"';
          i++;
        } else {
          dentroVirgolette = false;
        }
      } else {
        cella += ch;
      }
      continue;
    }
    if (ch === '"') {
      dentroVirgolette = true;
    } else if (ch === delim) {
      riga.push(cella);
      cella = '';
    } else if (ch === '\n') {
      riga.push(cella);
      cella = '';
      if (riga.some((c) => c.trim() !== '')) righe.push(riga);
      riga = [];
    } else {
      cella += ch;
    }
  }
  riga.push(cella);
  if (riga.some((c) => c.trim() !== '')) righe.push(riga);
  if (righe.length < 2) return [];
  const intestazioni = righe[0]!.map((h) => h.trim());
  return righe.slice(1).map((celle) => {
    const obj: Record<string, string> = {};
    intestazioni.forEach((h, idx) => {
      obj[h] = (celle[idx] ?? '').trim();
    });
    return obj;
  });
}

/* ------------------------------------------------------------------ */
/* Valori di default e derivazioni                                     */
/* ------------------------------------------------------------------ */

const CONCENTRAZIONI_MAP: Record<string, Concentrazione> = {
  'eau fraiche': 'Eau Fraîche',
  'eau fraîche': 'Eau Fraîche',
  eaufraiche: 'Eau Fraîche',
  edc: 'EDC',
  'eau de cologne': 'EDC',
  cologne: 'EDC',
  edt: 'EDT',
  'eau de toilette': 'EDT',
  edp: 'EDP',
  'eau de parfum': 'EDP',
  parfum: 'Parfum',
  extrait: 'Extrait',
  'extrait de parfum': 'Extrait',
  olio: 'Olio',
  attar: 'Olio',
  'olio profumato': 'Olio',
  'body mist': 'Body Mist',
  mist: 'Body Mist',
  'acqua profumata': 'Body Mist',
};

const FAMIGLIE_MAP: Record<string, Famiglia> = {};
for (const fam of Object.keys(FAMIGLIE_INFO) as Famiglia[]) {
  FAMIGLIE_MAP[normalizza(fam)] = fam;
}
FAMIGLIE_MAP['orientale'] = 'Ambrata';
FAMIGLIE_MAP['ambrata orientale'] = 'Ambrata';
FAMIGLIE_MAP['agrumata fresca'] = 'Agrumata';
FAMIGLIE_MAP['marina'] = 'Acquatica';

const TIPI_MAP: Record<string, TipoBrand> = {};
for (const t of TIPI_BRAND) TIPI_MAP[normalizza(t.value)] = t.value;
TIPI_MAP['accessibile'] = 'Economico';
TIPI_MAP['low cost'] = 'Economico';
TIPI_MAP['luxury'] = 'Nicchia';

const GENERI_MAP: Record<string, Genere> = {
  unisex: 'Unisex',
  maschile: 'Maschile',
  uomo: 'Maschile',
  femminile: 'Femminile',
  donna: 'Femminile',
};

const SCIA_MAP: Record<string, Scia> = {
  intima: 'Intima',
  moderata: 'Moderata',
  marcata: 'Marcata',
  intensa: 'Intensa',
};

const PUNTI_VALIDI = Object.keys(PUNTI_CORPO) as PuntoCorpo[];

const PUNTI_DEFAULT: Record<Concentrazione, PuntoCorpo[]> = {
  'Eau Fraîche': ['lati_collo', 'polsi', 'piega_gomito'],
  EDC: ['lati_collo', 'polsi', 'piega_gomito'],
  EDT: ['lati_collo', 'polsi', 'piega_gomito'],
  EDP: ['lati_collo', 'polsi', 'centro_petto'],
  Parfum: ['lati_collo', 'polsi', 'centro_petto'],
  Extrait: ['lati_collo', 'polsi', 'dietro_orecchie'],
  Olio: ['polsi', 'lati_collo', 'piega_gomito'],
  'Body Mist': ['lati_collo', 'polsi', 'piega_gomito', 'caviglie'],
};

const SPRUZZI_BASE: Record<Concentrazione, number> = {
  'Eau Fraîche': 5,
  EDC: 4,
  EDT: 3,
  EDP: 2,
  Parfum: 2,
  Extrait: 1,
  Olio: 1,
  'Body Mist': 6,
};
const SCIA_ADJ: Record<Scia, number> = { Intima: 1, Moderata: 0, Marcata: -0.5, Intensa: -1 };

const METRICHE_DEFAULT: Record<Concentrazione, { long: [number, number]; scia: Scia; vers: number; qp: number; voto: number }> = {
  'Eau Fraîche': { long: [2, 4], scia: 'Intima', vers: 4.3, qp: 4.0, voto: 4.0 },
  EDC: { long: [3, 5], scia: 'Moderata', vers: 4.1, qp: 4.0, voto: 4.0 },
  EDT: { long: [4, 6], scia: 'Moderata', vers: 4.2, qp: 4.0, voto: 4.0 },
  EDP: { long: [6, 8], scia: 'Marcata', vers: 4.0, qp: 4.0, voto: 4.0 },
  Parfum: { long: [7, 9], scia: 'Marcata', vers: 3.8, qp: 3.9, voto: 4.1 },
  Extrait: { long: [8, 12], scia: 'Intensa', vers: 3.5, qp: 3.9, voto: 4.1 },
  Olio: { long: [6, 9], scia: 'Moderata', vers: 3.8, qp: 4.2, voto: 4.0 },
  'Body Mist': { long: [3, 4], scia: 'Intima', vers: 4.0, qp: 4.2, voto: 3.9 },
};

const STAGIONI_DEFAULT: Record<Famiglia, [number, number, number, number]> = {
  Agrumata: [90, 88, 60, 35],
  Floreale: [88, 78, 68, 52],
  Legnosa: [72, 60, 82, 78],
  Ambrata: [50, 35, 86, 92],
  Gourmand: [55, 40, 84, 88],
  Aromatica: [84, 80, 74, 55],
  Chypre: [82, 68, 80, 68],
  Fougère: [78, 76, 74, 65],
  Acquatica: [86, 92, 62, 35],
  Cuoiata: [62, 48, 86, 86],
  Muschiata: [84, 80, 80, 70],
  Speziata: [62, 50, 86, 88],
};

const GN_DEFAULT: Record<Famiglia, [number, number]> = {
  Agrumata: [88, 48],
  Floreale: [80, 62],
  Legnosa: [70, 68],
  Ambrata: [42, 90],
  Gourmand: [50, 86],
  Aromatica: [82, 58],
  Chypre: [76, 72],
  Fougère: [72, 68],
  Acquatica: [86, 50],
  Cuoiata: [58, 85],
  Muschiata: [78, 68],
  Speziata: [58, 86],
};

/* Valori predefiniti: chiavi i18n del dizionario, tradotte al momento dell'uso. */
const LAYERING_DEFAULT: Record<Famiglia, string[]> = {
  Agrumata: ['imp.layering.muschioBianco', 'imp.layering.cremaNeutraIdratante', 'imp.layering.legniChiari'],
  Floreale: ['imp.layering.muschioBianco', 'imp.layering.vanigliaLeggera', 'imp.layering.legniCremosi'],
  Legnosa: ['imp.layering.irisPolveroso', 'imp.layering.ambraGrigia', 'imp.layering.vanigliaBourbon'],
  Ambrata: ['imp.layering.vanigliaBourbon', 'imp.layering.legniSpeziati', 'imp.layering.incensoOBenzoino'],
  Gourmand: ['imp.layering.vanigliaBourbon', 'imp.layering.muschioBianco', 'imp.layering.legniTostati'],
  Aromatica: ['imp.layering.muschioBianco', 'imp.layering.agrumiFreschi', 'imp.layering.vetiver'],
  Chypre: ['imp.layering.patchouli', 'imp.layering.rosa', 'imp.layering.muschioBianco'],
  Fougère: ['imp.layering.vanigliaBourbon', 'imp.layering.lavanda', 'imp.layering.legniSecchi'],
  Acquatica: ['imp.layering.muschioBianco', 'imp.layering.agrumiFreschi', 'imp.layering.legnoDiCedro'],
  Cuoiata: ['imp.layering.spezieDolci', 'imp.layering.legniScuri', 'imp.layering.ambra'],
  Muschiata: ['imp.layering.isoESuper', 'imp.layering.ambraGrigia', 'imp.layering.florealiBianchi'],
  Speziata: ['imp.layering.vaniglia', 'imp.layering.legniScuri', 'imp.layering.ambra'],
};

/* Valori predefiniti: chiavi i18n del dizionario, tradotte al momento dell'uso. */
const STILI_DEFAULT: Record<Famiglia, string[]> = {
  Agrumata: ['imp.stili.casualPulito', 'imp.stili.smartCasual', 'imp.stili.eleganteEstivo'],
  Floreale: ['imp.stili.eleganteRomantico', 'imp.stili.smartCasual', 'imp.stili.casualPulito'],
  Legnosa: ['imp.stili.sartorialeMorbido', 'imp.stili.smartCasual', 'imp.stili.cappottoEMaglia'],
  Ambrata: ['imp.stili.sartorialeSerale', 'imp.stili.eleganteInvernale', 'imp.stili.totalBlack'],
  Gourmand: ['imp.stili.casualChic', 'imp.stili.seraDInverno', 'imp.stili.streetwearCurato'],
  Aromatica: ['imp.stili.casualPulito', 'imp.stili.sportivoUrbano', 'imp.stili.smartCasual'],
  Chypre: ['imp.stili.sartorialeElegante', 'imp.stili.ufficioFormale', 'imp.stili.lookRetro'],
  Fougère: ['imp.stili.casualPulito', 'imp.stili.smartCasual', 'imp.stili.seraleRilassato'],
  Acquatica: ['imp.stili.casualEstivo', 'imp.stili.sportivoPulito', 'imp.stili.chinosECamicia'],
  Cuoiata: ['imp.stili.bikerPelle', 'imp.stili.sartorialeScuro', 'imp.stili.seraleRockChic'],
  Muschiata: ['imp.stili.minimalPulito', 'imp.stili.casualChic', 'imp.stili.loungewearCurato'],
  Speziata: ['imp.stili.sartorialeAutunnale', 'imp.stili.seraleElegante', 'imp.stili.casualDiCarattere'],
};

const round1 = (n: number) => Math.round(n * 10) / 10;

function fasciaDaPrezzo(p100: number): (typeof FASCE_ORDER)[number] {
  if (p100 >= 180) return 'Lusso';
  if (p100 >= 100) return 'Designer';
  if (p100 >= 35) return 'Medio';
  return 'Economico';
}

function generaFormati(p100: number, conc: Concentrazione, fascia: string): PrezzoFormato[] {
  const rows: PrezzoFormato[] = [];
  if (conc === 'Body Mist') {
    return [
      { formato_ml: 90, tipo: 'Retail', fascia_min: Math.round(p100 * 0.85), fascia_max: Math.round(p100 * 1.1), nota_canale: t('imp.canaleBoutiqueCatena') },
      { formato_ml: 240, tipo: 'Retail', fascia_min: Math.round(p100 * 1.7), fascia_max: Math.round(p100 * 2.1), nota_canale: t('imp.canaleFormatoFamiglia') },
    ];
  }
  const add = (ml: number, mid: number, tipo: string, nota: string) => {
    const min = Math.max(2, Math.round(mid * 0.88));
    const max = Math.max(min + 1, Math.round(mid * 1.14));
    rows.push({ formato_ml: ml, tipo, fascia_min: min, fascia_max: max, nota_canale: nota });
  };
  add(2, Math.max(3, p100 * 0.035), 'Sample', t('imp.canaleCampioncino'));
  add(5, Math.max(6, p100 * 0.075), 'Decant', t('imp.canaleDecant'));
  if (p100 >= 45) add(30, p100 * 0.48, 'Retail', t('imp.canaleProfumeria'));
  add(50, p100 * 0.7, 'Retail', t('imp.canaleProfumeria'));
  add(100, p100, 'Retail', t('imp.canaleProfumeria'));
  if ((fascia === 'Lusso' || fascia === 'Designer') && ['EDC', 'EDT', 'EDP', 'Parfum'].includes(conc)) {
    add(100, p100 * 0.68, 'Tester', t('imp.canaleTester'));
  }
  return rows;
}

function rangeSpruzzi(v: number): string {
  const r = Math.round(v);
  if (r <= 1) return '1';
  if (r === 2) return '2';
  return `${Math.max(1, r - 1)}-${r}`;
}

function generaSpruzzi(conc: Concentrazione, scia: Scia): Record<string, string> {
  const out: Record<string, string> = {};
  const contesti: Record<string, number> = { ufficio: -1, quotidiano: 0, sera: 1 };
  const climi: Record<string, number> = { caldo: -1, mite: 0, freddo: 1 };
  for (const [co, ca] of Object.entries(contesti)) {
    for (const [cl, cla] of Object.entries(climi)) {
      out[`${co}_${cl}`] = rangeSpruzzi(clamp(SPRUZZI_BASE[conc] + ca + cla + SCIA_ADJ[scia], 1, 8));
    }
  }
  return out;
}

function avvertenzeDefault(): string[] {
  return [t('imp.avvertenzaPolsi'), t('imp.avvertenzaPelle'), t('imp.avvertenzaOcchi')];
}

/* ------------------------------------------------------------------ */
/* Normalizzazione di un singolo record                                */
/* ------------------------------------------------------------------ */

export interface EsitoRecord {
  profumo?: Fragrance;
  errori: string[];
  avvisi: string[];
}

export function normalizzaRecord(rec: Record<string, unknown>, indice: number): EsitoRecord {
  const g = creaGetter(rec);
  const errori: string[] = [];
  const avvisi: string[] = [];
  const etichetta = `Riga ${indice + 1}`;

  const nome = testo(g('nome', 'name'));
  const brand = testo(g('brand', 'brand_name', 'maison'));
  if (!nome) errori.push(`${etichetta}: manca il campo obbligatorio "nome".`);
  if (!brand) errori.push(`${etichetta}: manca il campo obbligatorio "brand".`);
  if (!nome || !brand) return { errori, avvisi };

  const famigliaRaw = normalizza(testo(g('famiglia_principale', 'famiglia', 'famiglia_olfattiva', 'family')));
  const famiglia = FAMIGLIE_MAP[famigliaRaw];
  if (!famiglia) {
    errori.push(
      `${etichetta} (${nome}): famiglia olfattiva mancante o non valida. Usa una tra: ${Object.keys(FAMIGLIE_INFO).join(', ')}.`,
    );
  }
  const concRaw = normalizza(testo(g('concentrazione', 'concentrazione_breve', 'conc', 'concentration')));
  const conc = CONCENTRAZIONI_MAP[concRaw];
  if (!conc) {
    errori.push(
      `${etichetta} (${nome}): concentrazione mancante o non valida. Usa: Eau Fraîche, EDC, EDT, EDP, Parfum, Extrait, Olio, Body Mist.`,
    );
  }
  if (!famiglia || !conc) return { errori, avvisi };

  /* --- Campi descrittivi --- */
  const tipoRaw = normalizza(testo(g('tipo_brand', 'tipo', 'tipo_marca')));
  let tipoBrand: TipoBrand = TIPI_MAP[tipoRaw] ?? 'Designer';
  if (!TIPI_MAP[tipoRaw]) avvisi.push(`${etichetta} (${nome}): tipo_brand assente o non riconosciuto, impostato su "Designer".`);

  const annoNum = num(g('anno', 'anno_di_lancio', 'year'));
  const anno = annoNum && annoNum >= 1700 && annoNum <= 2100 ? Math.round(annoNum) : new Date().getFullYear();
  if (!annoNum) avvisi.push(`${etichetta} (${nome}): anno assente, impostato su ${anno}.`);

  const profumiere = testo(g('profumiere', 'naso', 'perfumer')) || 'Non dichiarato';
  const genereRaw = normalizza(testo(g('genere_percepito', 'genere', 'target')));
  const genere = GENERI_MAP[genereRaw] ?? 'Unisex';
  const sottofamiglia = testo(g('sottofamiglia', 'subfamiglia')) || famiglia;

  const splitNote = (v: unknown) => splitLista(v).filter(Boolean);
  const piramideObj = (rec.piramide && typeof rec.piramide === 'object' ? rec.piramide : {}) as Record<string, unknown>;
  const testa = splitNote(g('testa', 'note_di_testa') ?? piramideObj.testa);
  const cuore = splitNote(g('cuore', 'note_di_cuore') ?? piramideObj.cuore);
  const fondo = splitNote(g('fondo', 'note_di_fondo') ?? piramideObj.fondo);
  if (!testa.length && !cuore.length && !fondo.length) {
    errori.push(`${etichetta} (${nome}): inserisci almeno una nota tra testa, cuore e fondo.`);
  }

  const descrizione =
    testo(g('descrizione_breve', 'descrizione', 'description')) ||
    `Composizione ${famiglia.toLowerCase()} con note di ${[...testa, ...cuore, ...fondo].slice(0, 4).join(', ')}.`;

  /* --- Accordi --- */
  let accordi: { nome: string; peso: number }[] = [];
  const accordiRaw = g('accordi_principali', 'accordi', 'accordi_principali_json');
  if (Array.isArray(accordiRaw)) {
    accordi = accordiRaw
      .map((a) => {
        if (a && typeof a === 'object') {
          const o = a as Record<string, unknown>;
          return { nome: testo(o.nome ?? o.name), peso: num(o.peso ?? o.weight) ?? 60 };
        }
        return { nome: testo(a), peso: 60 };
      })
      .filter((a) => a.nome);
  } else if (typeof accordiRaw === 'string') {
    accordi = splitLista(accordiRaw)
      .map((voce) => {
        const [n, p] = voce.split(':');
        return { nome: testo(n), peso: Math.round(clamp(num(p) ?? 65, 5, 100)) };
      })
      .filter((a) => a.nome);
  }
  if (!accordi.length) {
    accordi = [
      { nome: famiglia, peso: 85 },
      { nome: 'Muschiato', peso: 50 },
      { nome: 'Legnoso', peso: 40 },
    ];
    avvisi.push(`${etichetta} (${nome}): accordi assenti, generati automaticamente dalla famiglia.`);
  }

  /* --- Prezzi --- */
  const p100Raw = num(g('prezzo_100ml', 'prezzo_riferimento', 'prezzo', 'price_100ml'));
  const fasciaRaw = normalizza(testo(g('fascia_prezzo', 'fascia')));
  const fasciaValida = FASCE_ORDER.find((f) => normalizza(f) === fasciaRaw);
  const p100 = p100Raw && p100Raw > 0 ? p100Raw : 60;
  const fascia = fasciaValida ?? fasciaDaPrezzo(p100);

  let prezziFormati: PrezzoFormato[] = [];
  const formatiRaw = rec.prezzi_formati ?? g('prezzi_formati', 'formati');
  if (Array.isArray(formatiRaw)) {
    for (const row of formatiRaw) {
      if (!row || typeof row !== 'object') continue;
      const r = row as Record<string, unknown>;
      const ml = num(r.formato_ml ?? r.ml);
      const min = num(r.fascia_min ?? r.min);
      const max = num(r.fascia_max ?? r.max);
      if (!ml || ml <= 0 || min === undefined || max === undefined || min < 0 || max < min) {
        avvisi.push(`${etichetta} (${nome}): un formato prezzi non valido è stato ignorato.`);
        continue;
      }
      prezziFormati.push({
        formato_ml: ml,
        tipo: testo(r.tipo) || 'Retail',
        fascia_min: min,
        fascia_max: max,
        nota_canale: testo(r.nota_canale) || 'Comparatore online generico',
      });
    }
  } else if (typeof formatiRaw === 'string' && formatiRaw.trim()) {
    // formato CSV compatto: "50:60-80:Retail|100:90-120:Retail"
    for (const blocco of splitLista(formatiRaw)) {
      const parti = blocco.split(':');
      const ml = num(parti[0]);
      const range = (parti[1] ?? '').split('-');
      const min = num(range[0]);
      const max = num(range[1]);
      if (!ml || min === undefined || max === undefined) {
        avvisi.push(`${etichetta} (${nome}): formato prezzi "${blocco}" non valido, ignorato.`);
        continue;
      }
      prezziFormati.push({
        formato_ml: ml,
        tipo: testo(parti[2]) || 'Retail',
        fascia_min: min,
        fascia_max: max,
        nota_canale: 'Comparatore online generico',
      });
    }
  }
  if (!prezziFormati.length) {
    prezziFormati = generaFormati(p100, conc, fascia);
    avvisi.push(`${etichetta} (${nome}): formati prezzi generati automaticamente da un prezzo di riferimento di € ${p100}.`);
  }
  if (!prezziFormati.some((r) => r.tipo === 'Retail')) {
    prezziFormati.push({
      formato_ml: 100,
      tipo: 'Retail',
      fascia_min: Math.round(p100 * 0.88),
      fascia_max: Math.round(p100 * 1.14),
      nota_canale: 'Comparatore online generico',
    });
  }

  /* --- Metriche --- */
  const dm = METRICHE_DEFAULT[conc];
  const metricheObj = (rec.metriche && typeof rec.metriche === 'object' ? rec.metriche : {}) as Record<string, unknown>;
  const lmin = clamp(Math.round(num(g('longevita_ore_min', 'longevita_min') ?? metricheObj.longevita_ore_min ?? dm.long[0]) ?? dm.long[0]), 1, 24);
  const lmax = clamp(Math.round(num(g('longevita_ore_max', 'longevita_max') ?? metricheObj.longevita_ore_max ?? dm.long[1]) ?? dm.long[1]), lmin + 1, 24);
  const sciaRaw = normalizza(testo(g('scia', 'sillage') ?? metricheObj.scia));
  const scia: Scia = SCIA_MAP[sciaRaw] ?? dm.scia;
  const proiezioneRaw = normalizza(testo(g('proiezione') ?? metricheObj.proiezione));
  const proiezione: Scia = SCIA_MAP[proiezioneRaw] ?? scia;
  const avg = (lmin + lmax) / 2;
  const pLong = clamp(
    num(g('punteggio_longevita', 'longevita_punteggio') ?? metricheObj.punteggio_longevita) ?? 1 + ((avg - 2) / 10) * 4,
    1,
    5,
  );
  const pScia = clamp(num(g('punteggio_scia') ?? metricheObj.punteggio_scia) ?? SCIA_PUNTI[scia] ?? 3, 1, 5);
  const vers = clamp(num(g('versatilita') ?? metricheObj.versatilita) ?? dm.vers, 1, 5);
  const qp = clamp(num(g('rapporto_qualita_prezzo', 'qualita_prezzo') ?? metricheObj.rapporto_qualita_prezzo) ?? dm.qp, 1, 5);
  const voto = clamp(num(g('valutazione_media', 'valutazione') ?? metricheObj.valutazione_media) ?? dm.voto, 1, 5);

  /* --- Stagioni / giorno-notte --- */
  const stagDefault = STAGIONI_DEFAULT[famiglia];
  const stagRaw = g('stagioni', 'stagionalita');
  let stagioni = {
    primavera: stagDefault[0],
    estate: stagDefault[1],
    autunno: stagDefault[2],
    inverno: stagDefault[3],
  };
  if (stagRaw && typeof stagRaw === 'object' && !Array.isArray(stagRaw)) {
    const o = stagRaw as Record<string, unknown>;
    stagioni = {
      primavera: clamp(num(o.primavera) ?? stagDefault[0], 0, 100),
      estate: clamp(num(o.estate) ?? stagDefault[1], 0, 100),
      autunno: clamp(num(o.autunno) ?? stagDefault[2], 0, 100),
      inverno: clamp(num(o.inverno) ?? stagDefault[3], 0, 100),
    };
  } else if (typeof stagRaw === 'string' && stagRaw.trim()) {
    const parti = stagRaw.split('|').map((x) => num(x));
    if (parti.length === 4 && parti.every((x) => x !== undefined)) {
      stagioni = {
        primavera: clamp(parti[0]!, 0, 100),
        estate: clamp(parti[1]!, 0, 100),
        autunno: clamp(parti[2]!, 0, 100),
        inverno: clamp(parti[3]!, 0, 100),
      };
    } else {
      // formato primavera:80|estate:90|...
      const mappa: Record<string, number> = {};
      for (const voce of stagRaw.split('|')) {
        const [k, v] = voce.split(':');
        const n = num(v);
        if (k && n !== undefined) mappa[normalizza(k)] = clamp(n, 0, 100);
      }
      stagioni = {
        primavera: mappa.primavera ?? stagDefault[0],
        estate: mappa.estate ?? stagDefault[1],
        autunno: mappa.autunno ?? stagDefault[2],
        inverno: mappa.inverno ?? stagDefault[3],
      };
    }
  }
  const gnDefault = GN_DEFAULT[famiglia];
  const gnRaw = g('giorno_vs_notte', 'giorno_notte');
  let giornoNotte = { giorno: gnDefault[0], notte: gnDefault[1] };
  if (gnRaw && typeof gnRaw === 'object' && !Array.isArray(gnRaw)) {
    const o = gnRaw as Record<string, unknown>;
    giornoNotte = {
      giorno: clamp(num(o.giorno) ?? gnDefault[0], 0, 100),
      notte: clamp(num(o.notte) ?? gnDefault[1], 0, 100),
    };
  } else if (typeof gnRaw === 'string' && gnRaw.trim()) {
    const parti = gnRaw.split('|').map((x) => num(x));
    if (parti.length === 2 && parti[0] !== undefined && parti[1] !== undefined) {
      giornoNotte = { giorno: clamp(parti[0], 0, 100), notte: clamp(parti[1], 0, 100) };
    } else {
      const g1 = num((gnRaw.split('|').find((x) => normalizza(x).startsWith('giorno')) ?? '').split(':')[1]);
      const n1 = num((gnRaw.split('|').find((x) => normalizza(x).startsWith('notte')) ?? '').split(':')[1]);
      giornoNotte = { giorno: clamp(g1 ?? gnDefault[0], 0, 100), notte: clamp(n1 ?? gnDefault[1], 0, 100) };
    }
  }

  /* --- Occasioni --- */
  const occasioniRaw = g('occasioni', 'occasione');
  const occasioniValide = OCCASIONI.map((o) => ({ orig: o, norm: normalizza(o) }));
  const occasioni: Occasione[] = [];
  for (const o of splitLista(occasioniRaw)) {
    const trovata = occasioniValide.find((x) => x.norm === normalizza(o))?.orig;
    if (trovata && !occasioni.includes(trovata)) occasioni.push(trovata);
  }
  if (!occasioni.length) {
    occasioni.push('Quotidiano');
    avvisi.push(`${etichetta} (${nome}): occasioni assenti, impostato "Quotidiano".`);
  }

  /* --- Guida d'uso --- */
  const guidaObj = (rec.guida_uso && typeof rec.guida_uso === 'object' ? rec.guida_uso : {}) as Record<string, unknown>;
  const puntiRaw = g('punti_consigliati', 'punti') ?? guidaObj.punti_consigliati;
  const punti = splitLista(puntiRaw)
    .map((p) => normalizza(p).replace(/\s+/g, '_'))
    .filter((p): p is PuntoCorpo => (PUNTI_VALIDI as string[]).includes(p));
  const puntiFinali: PuntoCorpo[] = punti.length ? punti : [...PUNTI_DEFAULT[conc]];
  const avvertenze = splitLista(g('dove_non_metterlo')).length
    ? splitLista(g('dove_non_metterlo'))
    : Array.isArray(guidaObj.dove_non_metterlo)
      ? (guidaObj.dove_non_metterlo as unknown[]).map(testo).filter(Boolean)
      : avvertenzeDefault();
  const noteTessuti =
    testo(g('note_tessuti')) ||
    testo(guidaObj.note_tessuti) ||
    'Sicuro sulla maggior parte dei tessuti: nebulizza a 15–20 cm e testa prima su seta, lino o capi bianchi molto delicati.';

  /* --- Abbinamenti --- */
  const abbObj = (rec.abbinamenti && typeof rec.abbinamenti === 'object' ? rec.abbinamenti : {}) as Record<string, unknown>;
  const stili = splitLista(g('stili_outfit', 'stili') ?? abbObj.stili_outfit);
  const layering = splitLista(g('note_layering', 'layering') ?? abbObj.note_layering);

  /* --- Immagine --- */
  const imgObj = (rec.immagine && typeof rec.immagine === 'object' ? rec.immagine : {}) as Record<string, unknown>;
  const immagineGrezza = g('immagine_url', 'image_url', 'immagine');
  const immagineUrl = testo(
    g('immagine_url', 'image_url') ?? imgObj.url ?? (typeof immagineGrezza === 'string' ? immagineGrezza : ''),
  );
  const immagineAlt = testo(g('immagine_alt') ?? imgObj.alt) || `Flacone ${nome} di ${brand}`;
  const colore = testo(g('colore_accento', 'colore') ?? imgObj.colore_accento);
  const coloreAccento = /^#[0-9a-f]{6}$/i.test(colore) ? colore : FAMIGLIE_INFO[famiglia].colore;

  const idBase = testo(g('id', 'slug')) || slugify(`${brand}-${nome}`);
  const id = slugify(idBase) || `profumo-${indice + 1}`;

  const pop = num(g('popolarita', 'pop')) ?? 50;

  const profumo: Fragrance = {
    id,
    nome,
    brand,
    tipo_brand: tipoBrand,
    anno,
    profumiere,
    genere_percepito: genere,
    fascia_prezzo: fascia,
    concentrazione: conc,
    famiglia_principale: famiglia,
    sottofamiglia,
    descrizione_breve: descrizione,
    immagine: { url: immagineUrl, alt: immagineAlt, colore_accento: coloreAccento },
    piramide: { testa, cuore, fondo },
    accordi_principali: accordi,
    metriche: {
      longevita_ore_min: lmin,
      longevita_ore_max: lmax,
      punteggio_longevita: round1(pLong),
      scia,
      punteggio_scia: round1(pScia),
      proiezione,
      versatilita: round1(vers),
      rapporto_qualita_prezzo: round1(qp),
      valutazione_media: round1(voto),
    },
    stagioni,
    giorno_vs_notte: giornoNotte,
    occasioni,
    prezzi_formati: prezziFormati,
    guida_uso: {
      punti_consigliati: puntiFinali,
      spruzzi: generaSpruzzi(conc, scia),
      dove_non_metterlo: avvertenze,
      note_tessuti: noteTessuti,
    },
    abbinamenti: {
      stili_outfit: stili.length ? stili : [...STILI_DEFAULT[famiglia]],
      note_layering: layering.length ? layering : [...LAYERING_DEFAULT[famiglia]],
      alternative_id: Array.isArray(abbObj.alternative_id)
        ? (abbObj.alternative_id as unknown[]).map(testo).filter(Boolean)
        : [],
    },
    popolarita: clamp(pop, 0, 100),
  };

  return { profumo, errori, avvisi };
}

/* ------------------------------------------------------------------ */
/* Import completo + alternative                                       */
/* ------------------------------------------------------------------ */

export interface RisultatoImport {
  profumi: Fragrance[];
  errori: string[];
  avvisi: string[];
}

function parseIngresso(testoGrezzo: string, formato: 'auto' | 'json' | 'csv'): { record: Record<string, unknown>[]; formatoUsato: 'json' | 'csv' } {
  const testoPulito = testoGrezzo.replace(/^\uFEFF/, '').trim();
  if (!testoPulito) throw new Error('Il contenuto è vuoto: incolla un JSON, un CSV oppure carica un file.');
  const sembraJson = testoPulito.startsWith('[') || testoPulito.startsWith('{');
  const usaJson = formato === 'json' || (formato === 'auto' && sembraJson);
  if (usaJson) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(testoPulito);
    } catch {
      throw new Error('JSON non valido: controlla virgole, parentesi e virgolette.');
    }
    let lista: unknown[] = [];
    if (Array.isArray(parsed)) lista = parsed;
    else if (parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).profumi)) {
      lista = (parsed as Record<string, unknown>).profumi as unknown[];
    } else if (parsed && typeof parsed === 'object') {
      lista = [parsed];
    }
    const record = lista.filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === 'object' && !Array.isArray(x));
    if (!record.length) throw new Error('Il JSON non contiene profumi: serve un array di oggetti (o { "profumi": [...] }).');
    return { record, formatoUsato: 'json' };
  }
  const record = parseCSV(testoPulito);
  if (!record.length) throw new Error('CSV vuoto o senza righe di dati: la prima riga deve contenere le intestazioni.');
  return { record, formatoUsato: 'csv' };
}

/** Calcola 3 alternative di catalogo (stessa famiglia) per un profumo importato. */
function completaAlternative(nuovo: Fragrance, tutti: Fragrance[]): void {
  const esistenti = new Set(nuovo.abbinamenti.alternative_id.filter((id) => id !== nuovo.id && tutti.some((t) => t.id === id)));
  if (esistenti.size >= 3) {
    nuovo.abbinamenti.alternative_id = Array.from(esistenti).slice(0, 3);
    return;
  }
  const fasciaOrd: Record<string, number> = { Economico: 0, Medio: 1, Designer: 2, Lusso: 3 };
  const rif = (f: Fragrance) => {
    const retail = f.prezzi_formati.filter((r) => r.tipo === 'Retail');
    const pool = retail.length ? retail : f.prezzi_formati;
    const big = pool.reduce((a, b) => (b.formato_ml > a.formato_ml ? b : a));
    return (big.fascia_min + big.fascia_max) / 2 / big.formato_ml;
  };
  const stessa = tutti.filter((t) => t.id !== nuovo.id && !esistenti.has(t.id) && t.famiglia_principale === nuovo.famiglia_principale);
  const prendi = (cands: Fragrance[]) => {
    for (const c of cands) {
      if (c.id !== nuovo.id && !esistenti.has(c.id)) {
        esistenti.add(c.id);
        return;
      }
    }
  };
  prendi(
    [...stessa]
      .filter((t) => (fasciaOrd[t.fascia_prezzo] ?? 0) < (fasciaOrd[nuovo.fascia_prezzo] ?? 0) || rif(t) < rif(nuovo))
      .sort((a, b) => (fasciaOrd[a.fascia_prezzo] ?? 0) - (fasciaOrd[b.fascia_prezzo] ?? 0) || rif(a) - rif(b)),
  );
  prendi(
    [...stessa]
      .filter((t) => (fasciaOrd[t.fascia_prezzo] ?? 0) > (fasciaOrd[nuovo.fascia_prezzo] ?? 0) || t.metriche.punteggio_longevita > nuovo.metriche.punteggio_longevita)
      .sort((a, b) => (fasciaOrd[b.fascia_prezzo] ?? 0) - (fasciaOrd[a.fascia_prezzo] ?? 0)),
  );
  const stagioni = ['primavera', 'estate', 'autunno', 'inverno'] as const;
  const debole = [...stagioni].sort((a, b) => nuovo.stagioni[a] - nuovo.stagioni[b])[0]!;
  prendi([...stessa].sort((a, b) => b.stagioni[debole] - a.stagioni[debole]));
  prendi([...tutti].filter((t) => t.famiglia_principale === nuovo.famiglia_principale).sort((a, b) => (b.popolarita ?? 0) - (a.popolarita ?? 0)));
  prendi([...tutti].sort((a, b) => (b.popolarita ?? 0) - (a.popolarita ?? 0)));
  nuovo.abbinamenti.alternative_id = Array.from(esistenti).slice(0, 3);
  while (nuovo.abbinamenti.alternative_id.length < 3) {
    const riempitivo = tutti.find((t) => t.id !== nuovo.id && !nuovo.abbinamenti.alternative_id.includes(t.id));
    if (!riempitivo) break;
    nuovo.abbinamenti.alternative_id.push(riempitivo.id);
  }
}

export function importaDaTesto(
  testoGrezzo: string,
  formato: 'auto' | 'json' | 'csv',
  catalogoAttuale: Fragrance[],
  opzioni: { rinominaDuplicati?: boolean } = {},
): RisultatoImport {
  const { record } = parseIngresso(testoGrezzo, formato);
  const rinomina = opzioni.rinominaDuplicati ?? true;
  const errori: string[] = [];
  const avvisi: string[] = [];
  const profumi: Fragrance[] = [];
  const idVisti = new Set(catalogoAttuale.map((f) => f.id));

  record.forEach((r, i) => {
    const esito = normalizzaRecord(r, i);
    errori.push(...esito.errori);
    avvisi.push(...esito.avvisi);
    if (!esito.profumo) return;
    let id = esito.profumo.id;
    if (rinomina && idVisti.has(id)) {
      // id duplicato: aggiunge un suffisso numerico per non sovrascrivere
      let suffisso = 2;
      while (idVisti.has(`${id}-${suffisso}`)) suffisso++;
      const nuovoId = `${id}-${suffisso}`;
      avvisi.push(`Riga ${i + 1} (${esito.profumo.nome}): id "${id}" già presente, rinominato in "${nuovoId}".`);
      id = nuovoId;
      esito.profumo.id = id;
    }
    idVisti.add(id);
    profumi.push(esito.profumo);
  });

  const combinato = [...profumi, ...catalogoAttuale];
  for (const p of profumi) completaAlternative(p, combinato);

  return { profumi, errori, avvisi };
}

/* ------------------------------------------------------------------ */
/* Template CSV scaricabile                                            */
/* ------------------------------------------------------------------ */

export const COLONNE_CSV = [
  'id',
  'nome',
  'brand',
  'tipo_brand',
  'anno',
  'profumiere',
  'genere_percepito',
  'concentrazione',
  'famiglia_principale',
  'sottofamiglia',
  'descrizione_breve',
  'testa',
  'cuore',
  'fondo',
  'accordi',
  'stagioni',
  'giorno_notte',
  'occasioni',
  'punti_consigliati',
  'stili_outfit',
  'note_layering',
  'prezzo_100ml',
  'longevita_min',
  'longevita_max',
  'scia',
  'versatilita',
  'qualita_prezzo',
  'valutazione',
  'immagine_url',
  'colore_accento',
] as const;

function cellaCSV(v: string, delim: string): string {
  if (v.includes('"') || v.includes(delim) || v.includes('\n')) {
    return `"${v.replace(/"/g, '""')}"`;
  }
  return v;
}

export function modelloCSV(): string {
  const delim = ';';
  const righe = [
    [...COLONNE_CSV],
    [
      'atelier-example-ambra-2026',
      'Ambra Esempio',
      'Atelier Esempio',
      'Nicchia',
      '2026',
      'Mario Rossi',
      'Unisex',
      'EDP',
      'Ambrata',
      'Ambrata Speziata Legnosa',
      'Esempio completo di riga CSV: sostituisci i valori e duplica la riga per ogni nuovo profumo.',
      'Bergamotto|Pepe rosa',
      'Ambra|Cannella|Iris',
      'Vaniglia|Benzoino|Sandalo',
      'Ambrato:90|Speziato:70|Legnoso:55|Vanigliato:50',
      'primavera:60|estate:45|autunno:88|inverno:95',
      '45|90',
      'Sera/Eventi|Appuntamento|Cerimonia',
      'lati_collo|polsi|centro_petto',
      'Sartoriale serale|Total black',
      'Vaniglia bourbon|Legni speziati',
      '190',
      '7',
      '10',
      'Marcata',
      '3.8',
      '3.9',
      '4.2',
      '',
      '#B77A3E',
    ],
  ];
  return righe.map((r) => r.map((c) => cellaCSV(c, delim)).join(delim)).join('\r\n') + '\r\n';
}

export function scaricaFile(nome: string, contenuto: string, mime: string): void {
  const blob = new Blob([contenuto], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
