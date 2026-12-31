import type {
  Concentrazione,
  Famiglia,
  FasciaPrezzo,
  Genere,
  Occasione,
  PuntoCorpo,
  Scia,
  Stagione,
  StagioneFiltro,
  TipoBrand,
  TipoBrand as TB,
} from '../types/fragrance';

export const FAMIGLIE: Famiglia[] = [
  'Agrumata',
  'Floreale',
  'Legnosa',
  'Ambrata',
  'Gourmand',
  'Aromatica',
  'Chypre',
  'Fougère',
  'Acquatica',
  'Cuoiata',
  'Muschiata',
  'Speziata',
];

export const FAMIGLIE_INFO: Record<Famiglia, { colore: string; descrizione: string }> = {
  Agrumata: { colore: '#B99A45', descrizione: 'Limone, bergamotto, arancia: luminosa, frizzante, diurna.' },
  Floreale: { colore: '#C48B9F', descrizione: 'Rosa, gelsomino, iris, tuberosa: la famiglia più ampia e sfaccettata.' },
  Legnosa: { colore: '#8B6F52', descrizione: 'Cedro, sandalo, vetiver, oud: struttura, calore, eleganza.' },
  Ambrata: { colore: '#B77A3E', descrizione: 'Ambra, resine, vaniglia, spezie: avvolgente e persistente.' },
  Gourmand: { colore: '#A9744F', descrizione: 'Vaniglia, pralina, caffè, caramello: golosa e riconoscibile.' },
  Aromatica: { colore: '#7F9273', descrizione: 'Lavanda, menta, erbe aromatiche: fresca e ordinata.' },
  Chypre: { colore: '#8A7B5C', descrizione: 'Agrumi, patchouli, muschio di quercia: classica e sofisticata.' },
  Fougère: { colore: '#6F8A72', descrizione: 'Lavanda, cumarina, muschio: il maschile classico per eccellenza.' },
  Acquatica: { colore: '#6C8EA3', descrizione: 'Note marine, sale, agrumi: fresca, estiva, immediata.' },
  Cuoiata: { colore: '#8C5B44', descrizione: 'Cuoio, tabacco, legni scuri: carattere e profondità.' },
  Muschiata: { colore: '#9C9488', descrizione: 'Muschi bianchi e molecole pulite: pelle, intimità, versatilità.' },
  Speziata: { colore: '#B36A4C', descrizione: 'Pepe, cannella, cardamomo, zafferano: calda e vibrante.' },
};

export const FASCE: { value: FasciaPrezzo; label: string; hint: string }[] = [
  { value: 'Lusso', label: 'Lusso / Alta Profumeria / Nicchia', hint: 'Da ~€180 per 100 ml' },
  { value: 'Designer', label: 'Designer / Fascia Alta', hint: '~€100–179 per 100 ml' },
  { value: 'Medio', label: 'Fascia Media / Accessibile', hint: '~€35–99 per 100 ml' },
  { value: 'Economico', label: 'Economici / Low-Cost / Budget', hint: 'Sotto ~€35 per 100 ml' },
];
export const FASCE_ORDER: FasciaPrezzo[] = ['Lusso', 'Designer', 'Medio', 'Economico'];

export const CONCENTRAZIONI: Concentrazione[] = [
  'Eau Fraîche',
  'EDC',
  'EDT',
  'EDP',
  'Parfum',
  'Extrait',
  'Olio',
  'Body Mist',
];

export const CONCENTRAZIONI_INFO: Record<
  Concentrazione,
  { nome: string; badge: string; oli: string; durata: string; scia: string; nota: string }
> = {
  'Eau Fraîche': {
    nome: 'Eau Fraîche',
    badge: 'Eau Fraîche',
    oli: '1–3%',
    durata: '1–3 ore',
    scia: 'Intima',
    nota: 'Acqua profumata leggerissima, da rinfrescare durante la giornata.',
  },
  EDC: {
    nome: 'Eau de Cologne (EDC)',
    badge: 'EDC',
    oli: '2–5%',
    durata: '2–4 ore',
    scia: 'Intima–moderata',
    nota: 'Colonie agrumate e fresche, ideali con il caldo.',
  },
  EDT: {
    nome: 'Eau de Toilette (EDT)',
    badge: 'EDT',
    oli: '5–15%',
    durata: '4–6 ore',
    scia: 'Moderata',
    nota: 'Il compromesso quotidiano tra freschezza e presenza.',
  },
  EDP: {
    nome: 'Eau de Parfum (EDP)',
    badge: 'EDP',
    oli: '15–20%',
    durata: '6–9 ore',
    scia: 'Marcata',
    nota: 'Più concentrata e rotonda, standard della profumeria moderna.',
  },
  Parfum: {
    nome: 'Parfum',
    badge: 'Parfum',
    oli: '20–30%',
    durata: '7–10 ore',
    scia: 'Marcata–intensa',
    nota: 'Concentrazione ricca, da dosare con misura.',
  },
  Extrait: {
    nome: 'Extrait de Parfum',
    badge: 'Extrait',
    oli: '25–40%',
    durata: '8–12+ ore',
    scia: 'Intensa',
    nota: 'Il massimo della concentrazione: bastano pochi tocchi.',
  },
  Olio: {
    nome: 'Olio profumato / Attar',
    badge: 'Olio',
    oli: '15–100% (base oleosa)',
    durata: '6–10 ore',
    scia: 'Moderata–marcata',
    nota: 'Roll-on o attar: aderisce alla pelle, non nebulizzato.',
  },
  'Body Mist': {
    nome: 'Body Mist / Acqua profumata',
    badge: 'Body Mist',
    oli: '1–3%',
    durata: '2–4 ore',
    scia: 'Intima',
    nota: 'Bruma leggera per corpo e capelli, da riapplicare spesso.',
  },
};

export const TIPI_BRAND: { value: TipoBrand; label: string; hint: string }[] = [
  { value: 'Nicchia', label: 'Nicchia', hint: 'Maison artistiche e collezioni private' },
  { value: 'Designer', label: 'Designer', hint: 'Grandi case di moda e beauty' },
  { value: 'Storico', label: 'Storico', hint: 'Case fondate prima del 1970' },
  { value: 'Indie', label: 'Indie', hint: 'Realtà indipendenti e autoriali' },
  { value: 'Economico', label: 'Economico', hint: 'Brand accessibili e high-street' },
];

export const STAGIONI: { value: Stagione; label: string }[] = [
  { value: 'primavera', label: 'Primavera' },
  { value: 'estate', label: 'Estate' },
  { value: 'autunno', label: 'Autunno' },
  { value: 'inverno', label: 'Inverno' },
];

export const STAGIONI_FILTRO: { value: StagioneFiltro; label: string; hint: string }[] = [
  { value: 'Primavera', label: 'Primavera', hint: 'Punteggio ≥ 60' },
  { value: 'Estate', label: 'Estate', hint: 'Punteggio ≥ 60' },
  { value: 'Autunno', label: 'Autunno', hint: 'Punteggio ≥ 60' },
  { value: 'Inverno', label: 'Inverno', hint: 'Punteggio ≥ 60' },
  { value: 'Caldo intenso', label: 'Caldo intenso', hint: 'Estate ≥ 85 e inverno ≤ 45' },
  { value: 'Freddo rigido', label: 'Freddo rigido', hint: 'Inverno ≥ 80 ed estate ≤ 55' },
];
export const STAGIONI_LABEL: Record<Stagione, string> = {
  primavera: 'Primavera',
  estate: 'Estate',
  autunno: 'Autunno',
  inverno: 'Inverno',
};

export const OCCASIONI: Occasione[] = [
  'Quotidiano',
  'Ufficio/Scuola',
  'Sera/Eventi',
  'Appuntamento',
  'Sport/Palestra',
  'Viaggio',
  'Cerimonia',
];

export const GENERI: Genere[] = ['Unisex', 'Maschile', 'Femminile'];

export const LONGEVITA_FASCE: { value: string; label: string; hint: string }[] = [
  { value: 'Bassa', label: 'Bassa', hint: 'Meno di 3/5' },
  { value: 'Media', label: 'Media', hint: 'Da 3 a 3,9/5' },
  { value: 'Alta', label: 'Alta', hint: 'Da 4 a 4,4/5' },
  { value: 'Lunga durata', label: 'Lunga durata', hint: 'Da 4,5/5 in su' },
];

export const SCIE: Scia[] = ['Intima', 'Moderata', 'Marcata', 'Intensa'];

export const SCIA_PUNTI: Record<string, number> = {
  Intima: 1.8,
  Moderata: 2.9,
  Marcata: 3.8,
  Intensa: 4.6,
};

export const PUNTI_CORPO: Record<
  PuntoCorpo,
  { label: string; zona: string; descrizione: string }
> = {
  lati_collo: {
    label: 'Lati del collo',
    zona: 'Collo',
    descrizione: 'Punto caldo e ben aerato: diffonde la scia in modo graduale ed elegante. Ideale per la maggior parte delle fragranze.',
  },
  polsi: {
    label: 'Polsi',
    zona: 'Braccia',
    descrizione: 'Il classico punto di pulsazione, comodo per annusare la fragranza durante il giorno. Non strofinare dopo lo spruzzo.',
  },
  piega_gomito: {
    label: 'Piega del gomito',
    zona: 'Braccia',
    descrizione: 'Zona calda e discreta, ottima per fragranze fresche o legnose che hanno bisogno di calore per espandersi.',
  },
  centro_petto: {
    label: 'Centro del petto',
    zona: 'Torso',
    descrizione: 'Il punto che scalda di più la fragranza e ne esalta il cuore. Perfetto per EDP e composizioni avvolgenti, da usare con misura.',
  },
  nuca: {
    label: 'Nuca',
    zona: 'Collo (retro)',
    descrizione: 'Area calda e riservata: la scia si percepisce soprattutto da chi ti sta vicino o ti segue. Ottima per sere e appuntamenti.',
  },
  dietro_orecchie: {
    label: 'Dietro le orecchie',
    zona: 'Testa',
    descrizione: 'Tocco intimo e raffinato, da applicare una sola volta con moderazione. Da evitare su pelle irritata o con orecchini.',
  },
  caviglie: {
    label: 'Caviglie',
    zona: 'Gambe',
    descrizione: 'Trucco estivo: il calore sale lungo le gambe e crea una scia leggera e ariosa. Ideale con vestiti lunghi o sandali.',
  },
};

export const TIPI_PREZZO = ['Retail', 'Tester', 'Decant', 'Sample'];

export const ORDINAMENTI: { value: string; label: string }[] = [
  { value: 'popolarita', label: 'Popolarità' },
  { value: 'prezzo-asc', label: 'Prezzo crescente' },
  { value: 'prezzo-desc', label: 'Prezzo decrescente' },
  { value: 'euro-ml-asc', label: 'Miglior rapporto €/ml' },
  { value: 'longevita-desc', label: 'Longevità stimata' },
  { value: 'scia-desc', label: 'Scia / sillage' },
  { value: 'valutazione-desc', label: 'Valutazione' },
  { value: 'anno-desc', label: 'Anno (più recenti)' },
  { value: 'alfabetico-asc', label: 'Ordine alfabetico (A–Z)' },
];

export const DISCLAIMER_PREZZI =
  'Prezzi indicativi di riferimento, soggetti a variazioni tra rivenditori e offerte stagionali. Le fasce sono stime editoriali calcolate su un formato di riferimento e non costituiscono un’offerta commerciale.';

export const DISCLAIMER_RESa =
  'La resa di una fragranza è personale e varia con pH, idratazione della pelle, clima, temperatura e dosaggio. Le metriche sono stime editoriali indicative.';

/** Gruppi di note usati dal Quiz olfattivo (parole chiave normalizzate) */
export const QUIZ_GRUPPI_NOTE: { id: string; label: string; esempio: string; keywords: string[] }[] = [
  {
    id: 'agrumi',
    label: 'Agrumi freschi',
    esempio: 'bergamotto, limone, arancia',
    keywords: ['bergamotto', 'limone', 'arancia', 'mandarino', 'pompelmo', 'lime', 'neroli', 'petitgrain', 'agrum'],
  },
  {
    id: 'dolci',
    label: 'Vaniglia e dolci',
    esempio: 'vaniglia, pralina, caramello',
    keywords: ['vanigli', 'pralin', 'caramell', 'cioccolat', 'miele', 'tonka', 'cocco', 'mandorl', 'dolc', 'zuccher', 'cognac', 'rum', 'datto', 'datter'],
  },
  {
    id: 'fiori_bianchi',
    label: 'Fiori bianchi',
    esempio: 'gelsomino, tuberosa, mughetto',
    keywords: ['gelsom', 'tuberos', 'mughett', 'arancio', 'ylang', 'caprifogli', 'neroli', 'floreale bianco', 'giglio'],
  },
  {
    id: 'rosa_iris',
    label: 'Rosa e iris',
    esempio: 'rosa, iris, viola',
    keywords: ['rosa', 'iris', 'iridat', 'viola', 'viola', 'peonia', 'mimos', 'eliotrop', 'fresia'],
  },
  {
    id: 'legni',
    label: 'Legni e resine',
    esempio: 'sandalo, cedro, oud',
    keywords: ['legn', 'sandalo', 'cedro', 'vetiver', 'patchouli', 'oud', 'agar', 'guaiac', 'gaioac', 'akigala', 'incenso', 'mirra', 'benzoin', 'resinos', 'cipresso', 'pino', 'legno'],
  },
  {
    id: 'spezie',
    label: 'Spezie calde',
    esempio: 'cannella, cardamomo, pepe',
    keywords: ['spezi', 'cannell', 'cardamom', 'pepe', 'zafferan', 'noce moscata', 'garofano', 'zenzero', 'coriandolo', 'cumino', 'anice', 'origano', 'salvia'],
  },
  {
    id: 'frutta',
    label: 'Frutta succosa',
    esempio: 'ananas, mela, frutti rossi',
    keywords: ['fruttat', 'ananas', 'mela', 'pera', 'pesca', 'albicocc', 'ribes', 'lampon', 'prugna', 'mango', 'melone', 'papaya', 'frutti rossi', 'bacche', 'mora', 'litchi'],
  },
  {
    id: 'cuoio_fumo',
    label: 'Cuoio e tabacco',
    esempio: 'cuoio, tabacco, betulla',
    keywords: ['cuoio', 'cuoiat', 'tabacc', 'betulla', 'affumicat', 'fumo', 'quercia', 'focai', 'pelle'],
  },
  {
    id: 'marino',
    label: 'Note marine e minerali',
    esempio: 'note marine, sale, pietra focaia',
    keywords: ['marin', 'mare', 'acquatic', 'sale', 'salat', 'mineral', 'pietra focaia', 'muschio di quercia'],
  },
  {
    id: 'pulito',
    label: 'Muschio e pulito',
    esempio: 'muschio bianco, cashmeran, ambroxan',
    keywords: ['muschi', 'cashmeran', 'ambrett', 'cetalox', 'molecolar', 'iso e super', 'ambra grigia', 'polveros', 'talco'],
  },
];
export const TIPI_BRAND_VALUES = TIPI_BRAND.map((t) => t.value) as TB[];
export const BRAND_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const SERVIZI_COMPARATORE = [
  'Boutique ufficiale',
  'Profumeria autorizzata',
  'Comparatore online generico',
  'Rivenditore specializzato',
];

/**
 * Etichette canoniche (italiano) che compaiono nell'interfaccia senza essere
 * lette direttamente dal dataset. Vengono usate dallo script di estrazione
 * per costruire il materiale da tradurre (src/i18n/content/*).
 */
export const FRASI_METADATI: string[] = [
  ...Object.values(FAMIGLIE_INFO).map((x) => x.descrizione),
  ...FASCE.flatMap((x) => [x.label, x.hint]),
  ...Object.values(CONCENTRAZIONI_INFO).flatMap((x) => [x.nome, x.badge, x.oli, x.durata, x.scia, x.nota]),
  ...TIPI_BRAND.flatMap((x) => [x.label, x.hint]),
  ...STAGIONI.map((x) => x.label),
  ...STAGIONI_FILTRO.flatMap((x) => [x.label, x.hint]),
  ...OCCASIONI,
  ...GENERI,
  ...LONGEVITA_FASCE.flatMap((x) => [x.label, x.hint]),
  ...SCIE,
  ...Object.values(PUNTI_CORPO).flatMap((x) => [x.label, x.zona, x.descrizione]),
  ...ORDINAMENTI.map((x) => x.label),
  DISCLAIMER_PREZZI,
  DISCLAIMER_RESa,
  ...QUIZ_GRUPPI_NOTE.flatMap((x) => [x.label, x.esempio]),
  ...SERVIZI_COMPARATORE,
  'Non dichiarato',
  'Più accessibile',
  'Più intensa / superiore',
  'Variante stagionale',
];
