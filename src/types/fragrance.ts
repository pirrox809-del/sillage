export type TipoBrand = 'Nicchia' | 'Designer' | 'Storico' | 'Indie' | 'Economico';
export type Genere = 'Unisex' | 'Maschile' | 'Femminile';
export type FasciaPrezzo = 'Lusso' | 'Designer' | 'Medio' | 'Economico';
export type Concentrazione =
  | 'Eau Fraîche'
  | 'EDC'
  | 'EDT'
  | 'EDP'
  | 'Parfum'
  | 'Extrait'
  | 'Olio'
  | 'Body Mist';
export type Famiglia =
  | 'Agrumata'
  | 'Floreale'
  | 'Legnosa'
  | 'Ambrata'
  | 'Gourmand'
  | 'Aromatica'
  | 'Chypre'
  | 'Fougère'
  | 'Acquatica'
  | 'Cuoiata'
  | 'Muschiata'
  | 'Speziata';
export type Occasione =
  | 'Quotidiano'
  | 'Ufficio/Scuola'
  | 'Sera/Eventi'
  | 'Appuntamento'
  | 'Sport/Palestra'
  | 'Viaggio'
  | 'Cerimonia';
export type PuntoCorpo =
  | 'lati_collo'
  | 'polsi'
  | 'piega_gomito'
  | 'centro_petto'
  | 'nuca'
  | 'dietro_orecchie'
  | 'caviglie';
export type Scia = 'Intima' | 'Moderata' | 'Marcata' | 'Intensa';
export type Stagione = 'primavera' | 'estate' | 'autunno' | 'inverno';
export type StagioneFiltro = 'Primavera' | 'Estate' | 'Autunno' | 'Inverno' | 'Caldo intenso' | 'Freddo rigido';

export interface PrezzoFormato {
  formato_ml: number;
  tipo: 'Retail' | 'Tester' | 'Decant' | 'Sample' | string;
  fascia_min: number;
  fascia_max: number;
  nota_canale: string;
}

export interface Accordo {
  nome: string;
  peso: number;
}

export interface GuidaUso {
  punti_consigliati: PuntoCorpo[];
  spruzzi: Record<string, string>;
  dove_non_metterlo: string[];
  note_tessuti: string;
}

export interface Abbinamenti {
  stili_outfit: string[];
  note_layering: string[];
  alternative_id: string[];
}

export interface Fragrance {
  id: string;
  nome: string;
  brand: string;
  tipo_brand: TipoBrand;
  anno: number;
  profumiere: string;
  genere_percepito: Genere;
  fascia_prezzo: FasciaPrezzo;
  concentrazione: Concentrazione;
  famiglia_principale: Famiglia;
  sottofamiglia: string;
  descrizione_breve: string;
  immagine: {
    url: string;
    alt: string;
    colore_accento: string;
  };
  piramide: {
    testa: string[];
    cuore: string[];
    fondo: string[];
  };
  accordi_principali: Accordo[];
  metriche: {
    longevita_ore_min: number;
    longevita_ore_max: number;
    punteggio_longevita: number;
    scia: Scia;
    punteggio_scia: number;
    proiezione: Scia | string;
    versatilita: number;
    rapporto_qualita_prezzo: number;
    valutazione_media: number;
  };
  stagioni: Record<Stagione, number>;
  giorno_vs_notte: { giorno: number; notte: number };
  occasioni: Occasione[] | string[];
  prezzi_formati: PrezzoFormato[];
  guida_uso: GuidaUso;
  abbinamenti: Abbinamenti;
  popolarita?: number;
  /** Presente solo per i profumi importati dall'utente nel browser */
  _custom?: boolean;
}

export interface BrandInfo {
  brand: string;
  tipi: TipoBrand[];
  count: number;
}
