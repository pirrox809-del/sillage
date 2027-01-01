import type { Concentrazione, Occasione } from '../types/fragrance';

/* ------------------------------------------------------------------ */
/* Contenuti editoriali della guida Routine & Guida                    */
/*                                                                     */
/* Tutti i testi sono stringhe semplici (serializzabili): i file delle */
/* altre lingue (src/i18n/content/routine.<lang>.ts) replicano questa  */
/* stessa struttura. Gli id, i valori canonici (conc, contesto) e gli  */
/* ordini degli array non vanno tradotti.                              */
/* ------------------------------------------------------------------ */

export interface StatisticaRoutine {
  valore: string;
  etichetta: string;
}

export interface HeroRoutine {
  eyebrow: string;
  /** Parte del titolo prima della parola enfatizzata (inclusi gli spazi di separazione). */
  titoloPrima: string;
  /** Parola del titolo resa in corsivo. */
  titoloEnfasi: string;
  /** Parte del titolo dopo la parola enfatizzata (inclusi gli spazi di separazione). */
  titoloDopo: string;
  lead: string;
  statistiche: StatisticaRoutine[];
}

export interface StrumentoRapidoRoutine {
  etichetta: string;
  testo: string;
  cta: string;
}

export interface IndiceRoutine {
  titolo: string;
  strumentoRapido: StrumentoRapidoRoutine;
}

export interface CapitoloRoutine {
  /** Ancora della sezione (non tradurre). */
  id: string;
  breve: string;
  titolo: string;
  /** Argomento mostrato nell'occhiello "Capitolo N · {argomento}". */
  argomento: string;
  sottotitolo: string;
}

export interface DistanzaRoutine {
  fascia: string;
  esito: string;
  testo: string;
}

export interface PassaggioEnfasiRoutine {
  /** Testo prima della parte in grassetto (inclusi gli spazi di separazione). */
  prima: string;
  /** Parte in grassetto. */
  enfasi: string;
  /** Testo dopo la parte in grassetto (inclusi gli spazi di separazione). */
  dopo: string;
}

export interface MappaRoutine {
  selezionaPunto: string;
  /** Descrizione accessibile della mappa corporea. */
  descrizione: string;
  /** Etichetta del blocco con i profumi del catalogo che consigliano il punto selezionato. */
  catalogoTitolo: string;
}

export interface SupportoRoutine {
  titolo: string;
  intro: string;
  punti: string[];
  nota: string;
}

export interface SezionePuntiRoutine {
  intro: PassaggioEnfasiRoutine;
  distanze: DistanzaRoutine[];
  mappa: MappaRoutine;
  titoloSupporti: string;
  supporti: SupportoRoutine[];
}

export interface ErroreRoutine {
  titolo: string;
  perche: string;
  invece: string;
}

export interface SezioneErroriRoutine {
  /** Etichetta del blocco "Perché ·". */
  etichettaPerche: string;
  /** Etichetta del blocco "Cosa fare invece ·". */
  etichettaInvece: string;
  elenco: ErroreRoutine[];
}

export interface FaseRoutine {
  fase: string;
  tempo: string;
  sottotitolo: string;
  passi: string[];
  sintesi: string;
}

export interface EtichettaTestoRoutine {
  etichetta: string;
  testo: string;
}

export interface SezioneRitualeRoutine {
  fasi: FaseRoutine[];
  regolaOro: EtichettaTestoRoutine;
}

export interface ClasseSpruzziRoutine {
  /** Identificativo stabile della classe (non tradurre). */
  id: string;
  titolo: string;
  testo: string;
  /** Concentrazione canonica per badge e calcolo degli intervalli. */
  conc: Concentrazione;
  extra: string;
  punti: string;
}

export interface ChiamataStrumentoRoutine {
  eyebrow: string;
  titolo: string;
  testo: string;
  cta: string;
}

export interface SezioneSpruzziRoutine {
  colonnaContesto: string;
  etichettaDove: string;
  classi: ClasseSpruzziRoutine[];
  comeLeggere: EtichettaTestoRoutine;
  strumento: ChiamataStrumentoRoutine;
}

export interface StagioneGuidaRoutine {
  label: string;
  mesi: string;
  temperatura: string;
  note: string;
  dose: string;
  consiglio: string;
}

export interface RigaMomentoRoutine {
  /** Valore canonico dell'occasione (per tl() e come chiave). */
  contesto: Occasione;
  giorno: string;
  sera: string;
}

export interface EtichetteStagioniRoutine {
  temperatura: string;
  note: string;
  dose: string;
}

export interface ColonneMomentoRoutine {
  contesto: string;
  giorno: string;
  sera: string;
}

export interface SezioneTempisticaRoutine {
  titoloStagioni: string;
  etichetteStagioni: EtichetteStagioniRoutine;
  stagioniGuida: StagioneGuidaRoutine[];
  titoloMatrice: string;
  colonneMatrice: ColonneMomentoRoutine;
  matriceMomento: RigaMomentoRoutine[];
  regolaPratica: EtichettaTestoRoutine;
}

export interface TessutoRoutine {
  tessuto: string;
  testo: string;
}

export interface CombinazioneRoutine {
  a: string;
  b: string;
  perche: string;
}

export interface GruppoCombinazioniRoutine {
  titolo: string;
  elementi: CombinazioneRoutine[];
}

export interface SezioneAbbinamentiRoutine {
  titoloTessuti: string;
  tessuti: TessutoRoutine[];
  titoloLayering: string;
  regoleLayering: string[];
  comboSi: GruppoCombinazioniRoutine;
  comboNo: GruppoCombinazioniRoutine;
}

export interface RegolaConservazioneRoutine {
  titolo: string;
  testo: string;
}

export interface PAORoutine {
  tipo: string;
  durata: string;
  nota: string;
}

export interface TabellaPAORoutine {
  titolo: string;
  sottotitolo: string;
  colonne: {
    tipo: string;
    durata: string;
    note: string;
  };
  righe: PAORoutine[];
}

export interface SegnaliAlterazioneRoutine {
  titolo: string;
  elementi: string[];
  nota: string;
}

export interface SezioneConservazioneRoutine {
  regole: RegolaConservazioneRoutine[];
  pao: TabellaPAORoutine;
  segnali: SegnaliAlterazioneRoutine;
}

export interface ColonneConcentrazioniRoutine {
  concentrazione: string;
  oli: string;
  durata: string;
  scia: string;
  caratteristiche: string;
}

export interface SezioneConcentrazioniRoutine {
  colonne: ColonneConcentrazioniRoutine;
  nota: string;
}

export interface VoceGlossarioRoutine {
  termine: string;
  definizione: string;
}

export interface SezioneGlossarioRoutine {
  titolo: string;
  voci: VoceGlossarioRoutine[];
}

export interface SchedaChiusuraRoutine {
  titolo: string;
  testo: string;
}

export interface SezioneChiusuraRoutine {
  eyebrow: string;
  titolo: string;
  /** Tre schede, nello stesso ordine: calcolatore, quiz, catalogo. */
  schede: SchedaChiusuraRoutine[];
}

export interface ContenutiRoutine {
  hero: HeroRoutine;
  indice: IndiceRoutine;
  capitoli: CapitoloRoutine[];
  punti: SezionePuntiRoutine;
  errori: SezioneErroriRoutine;
  rituale: SezioneRitualeRoutine;
  spruzzi: SezioneSpruzziRoutine;
  tempistica: SezioneTempisticaRoutine;
  abbinamenti: SezioneAbbinamentiRoutine;
  conservazione: SezioneConservazioneRoutine;
  concentrazioni: SezioneConcentrazioniRoutine;
  glossario: SezioneGlossarioRoutine;
  chiusura: SezioneChiusuraRoutine;
}

/* ------------------------------------------------------------------ */
/* Contenuti italiani                                                  */
/* ------------------------------------------------------------------ */

export const ROUTINE_IT: ContenutiRoutine = {
  hero: {
    eyebrow: 'Routine & Guida',
    titoloPrima: 'L’arte di ',
    titoloEnfasi: 'indossare',
    titoloDopo: ' il profumo',
    lead: 'Otto capitoli per trasformare un gesto quotidiano in una routine consapevole: dove applicare, cosa evitare, quanti spruzzi servono, come abbinare e conservare le fragranze. Tutto ciò che serve per far durare e rendere al meglio ogni flacone.',
    statistiche: [
      { valore: '8', etichetta: 'capitoli pratici' },
      { valore: '7', etichetta: 'punti di applicazione' },
      { valore: '8', etichetta: 'concentrazioni spiegate' },
      { valore: '11', etichetta: 'voci di glossario' },
    ],
  },

  indice: {
    titolo: 'Indice',
    strumentoRapido: {
      etichetta: 'Strumento rapido',
      testo: 'Calcola la dose giusta per un profumo del catalogo o per una concentrazione.',
      cta: 'Calcolatore spruzzi',
    },
  },

  capitoli: [
    {
      id: 'dove-metterlo',
      breve: 'Dove metterlo',
      titolo: 'Dove metterlo: i punti giusti',
      argomento: 'Applicazione',
      sottotitolo:
        'I punti di pulsazione sono le zone dove il sangue scorre più vicino alla superficie: scaldano la fragranza e la diffondono con gradualità. Ecco dove, come e a quale distanza.',
    },
    {
      id: 'dove-non-metterlo',
      breve: 'Dove non metterlo',
      titolo: 'Dove NON metterlo e gli errori da evitare',
      argomento: 'Errori comuni',
      sottotitolo:
        'Il profumo contiene alcol e molecole concentrate: alcune zone della pelle e alcuni gesti quotidiani vanno evitati per non irritare, macchiare o rovinare la resa.',
    },
    {
      id: 'routine',
      breve: 'La routine',
      titolo: 'La routine in tre tempi: prima, durante, dopo',
      argomento: 'Metodo',
      sottotitolo:
        'Indossare bene un profumo è una sequenza di gesti semplici. Preparare la pelle, applicare con metodo e gestire i ritocchi fa durare la fragranza e la rende più fedele.',
    },
    {
      id: 'quanti-spruzzi',
      breve: 'Quanti spruzzi',
      titolo: 'Quanti spruzzi servono davvero',
      argomento: 'Dosaggio',
      sottotitolo:
        'Non esiste un numero universale: conta la concentrazione, il contesto, il clima e il tipo di pelle. Queste matrici danno un intervallo di partenza da adattare a te.',
    },
    {
      id: 'quando-metterlo',
      breve: 'Quando metterlo',
      titolo: 'Quando metterlo: stagioni, giorno e sera',
      argomento: 'Tempo e stagioni',
      sottotitolo:
        'La stessa fragranza si comporta in modo diverso a giugno e a gennaio, in ufficio e a cena. Il calendario delle stagioni e la matrice giorno–sera aiutano a scegliere momento e dose.',
    },
    {
      id: 'abbinamenti',
      breve: 'Abbinamenti',
      titolo: 'Abbinamenti: tessuti, outfit e layering',
      argomento: 'Stile',
      sottotitolo:
        'Il profumo vive anche sui tessuti che indossi e può essere stratificato con altre fragranze. Regole semplici per abbinamenti riusciti ed evitare combinazioni che si annullano.',
    },
    {
      id: 'conservazione',
      breve: 'Conservazione',
      titolo: 'Conservare il profumo: regole e segnali',
      argomento: 'Cura del flacone',
      sottotitolo:
        'Luce, calore e umidità sono i nemici di una fragranza. Una volta aperto, un flacone ben conservato resta fedele per anni; ecco come riconoscere i segnali di alterazione.',
    },
    {
      id: 'concentrazioni',
      breve: 'Concentrazioni e glossario',
      titolo: 'Concentrazioni, durata e glossario',
      argomento: 'Sapere di base',
      sottotitolo:
        'Dall’Eau Fraîche all’Extrait: percentuali di oli, durata e scia cambiano molto. In chiusura, i termini che ricorrono in ogni scheda olfattiva, spiegati senza giri di parole.',
    },
  ],

  punti: {
    intro: {
      prima:
        'I punti di pulsazione — lati del collo, polsi, piega del gomito, centro del petto, nuca, dietro le orecchie e caviglie — sono le zone in cui il sangue scorre più vicino alla superficie. Il calore corporeo aiuta le molecole a liberarsi lentamente, creando una scia naturale invece di una nuvola concentrata. Il segreto è la distanza: ',
      enfasi: '15–20 cm',
      dopo: ' dal flacone.',
    },
    distanze: [
      {
        fascia: '5–10 cm',
        esito: 'Troppo vicino',
        testo: 'Il getto bagna la pelle, l’alcol concentrato può irritare e la fragranza si appiattisce.',
      },
      {
        fascia: '15–20 cm',
        esito: 'Distanza ideale',
        testo: 'La nebulizzazione si distribuisce in una nuvola uniforme e asciuga in pochi secondi.',
      },
      {
        fascia: 'Oltre 30 cm',
        esito: 'Troppo lontano',
        testo: 'Gran parte del profumo finisce nell’aria o sul pavimento: dosi sprecate.',
      },
    ],
    mappa: {
      selezionaPunto: 'Seleziona un punto sulla mappa',
      descrizione: 'Mappa dei sette punti di applicazione del profumo',
      catalogoTitolo: 'Nel catalogo: profumi che lo consigliano',
    },
    titoloSupporti: 'Pelle, tessuti o capelli?',
    supporti: [
      {
        titolo: 'Sulla pelle',
        intro:
          'È il supporto che scalda e diffonde meglio: la fragranza si fonde con il pH e l’idratazione della cute e cambia con te.',
        punti: [
          'Parti da pelle pulita e idratata: crema neutra su collo, petto e polsi.',
          'Preferisci i punti di pulsazione, dove il calore è più costante.',
          '1–2 spruzzi per punto a 15–20 cm, poi lascia asciugare senza strofinare.',
          'Evita deodoranti o creme profumate nella stessa zona: si sovrappongono.',
        ],
        nota: 'La resa sulla pelle varia con pH, idratazione, clima e temperatura: è normale che lo stesso profumo duri di più in inverno.',
      },
      {
        titolo: 'Sui vestiti',
        intro:
          'I tessuti trattengono le molecole più a lungo della pelle e restituiscono il profumo lentamente, anche il giorno dopo.',
        punti: [
          'Funzionano bene cotone, lana, maglieria e tessuti con trama compatta.',
          'Spruzza a 20–30 cm, meglio se dall’interno del capo.',
          'Evita seta, lino, pelli delicate e tessuti chiari molto porosi.',
          'Fai sempre una prova su un angolo nascosto prima di procedere.',
        ],
        nota: 'Non spruzzare sulla pelle e subito dopo sullo stesso punto del vestito: l’alcol può lasciare un alone.',
      },
      {
        titolo: 'Sui capelli',
        intro:
          'I capelli sono un eccellente diffusore: ogni movimento libera una scia leggera. Servono però alcuni accorgimenti.',
        punti: [
          'Usa brume specifiche per capelli, preferibilmente senza alcol.',
          'Spruzza solo su lunghezze e punte, a 20 cm di distanza.',
          'Evita il cuoio capelluto sensibile o irritato: l’alcol secca la cute.',
          'Lava i capelli prima di cambiare fragranza: trattengono gli odori.',
        ],
        nota: 'Con concentrazioni alte o oli, evita i capelli: un tocco sui punti di pulsazione è più che sufficiente.',
      },
    ],
  },

  errori: {
    etichettaPerche: 'Perché ·',
    etichettaInvece: 'Cosa fare invece ·',
    elenco: [
      {
        titolo: 'Strofinare i polsi dopo lo spruzzo',
        perche:
          'L’attrito scalda e “rompe” le molecole più volatili, accorcia la resa e altera l’evoluzione delle note.',
        invece: 'Lascia asciugare all’aria per 30–60 secondi, senza strofinare e senza soffiare.',
      },
      {
        titolo: 'Pelle irritata, arrossata o appena rasata',
        perche:
          'La barriera cutanea è compromessa: l’alcol e gli allergeni penetrano più in fretta e provocano bruciore o rossore.',
        invece:
          'Aspetta almeno 30–60 minuti dalla rasatura, oppure applica sui lati del collo o sull’interno dei vestiti.',
      },
      {
        titolo: 'Ascelle e zone ad alta sudorazione',
        perche: 'Sudore, deodorante e alcol insieme creano un mix che vira all’acido e può irritare la pelle.',
        invece: 'Usa un deodorante neutro, asciuga bene la zona e tieni il profumo su collo, petto e polsi.',
      },
      {
        titolo: 'Pelle esposta al sole',
        perche:
          'Alcune note agrumate e fiorite (in particolare il bergamotto) sono fotosensibilizzanti: con il sole possono macchiare la pelle.',
        invece:
          'Preferisci zone coperte o i vestiti, applica sempre la protezione solare e rinnova il profumo solo la sera.',
      },
      {
        titolo: 'Gioielli, orologi e metalli',
        perche:
          'Alcol e oli essenziali opacizzano, macchiano o ossidano le finiture; sul metallo il profumo lascia residui appiccicosi.',
        invece: 'Indossa i gioielli dopo che il profumo è asciutto, oppure evita del tutto il contatto diretto.',
      },
      {
        titolo: 'Seta, lino e tessuti chiari delicati',
        perche:
          'Le fibre porose assorbono alcol e coloranti: possono restare aloni giallastri difficili da rimuovere.',
        invece:
          'Testa su un angolo nascosto, spruzza a 30 cm dall’interno o scegli una bruma senza alcol per i tessuti.',
      },
      {
        titolo: 'Occhi, viso e mucose',
        perche:
          'L’alcol brucia e le goccioline sospese irritano congiuntiva, naso e gola, soprattutto in luoghi chiusi.',
        invece:
          'Non spruzzare mai verso il viso: applica sui punti di pulsazione e, se vuoi, tampona con le mani.',
      },
      {
        titolo: 'Capelli e cuoio capelluto sensibile',
        perche:
          'L’alcol secca la fibra e irrita la cute; con il tempo i capelli possono trattenere odori sgradevoli.',
        invece:
          'Usa brume senza alcol solo su lunghezze e punte, oppure limita il profumo ai punti di pulsazione.',
      },
    ],
  },

  rituale: {
    fasi: [
      {
        fase: 'Prima',
        tempo: '2–3 minuti',
        sottotitolo: 'Prepara la pelle',
        passi: [
          'Fai la doccia con un detergente delicato e asciuga bene la pelle: l’umidità residua diluisce il profumo.',
          'Applica una crema idratante neutra su collo, petto e polsi e attendi 2–3 minuti che assorba.',
          'Scegli la fragranza in base a stagione, occasione e umore; se è nuova, annusala prima su carta.',
          'Indossa i vestiti e lascia i gioielli per ultimi: il profumo va su pelle pulita, non su creme profumate.',
        ],
        sintesi: 'Pelle pulita e idratata = più aderenza e resa più fedele.',
      },
      {
        fase: 'Durante',
        tempo: '30 secondi',
        sottotitolo: 'Applica con metodo',
        passi: [
          'Tieni il flacone a 15–20 cm dalla zona scelta e premi l’erogatore con un gesto breve e deciso.',
          'Distribuisci gli spruzzi su punti diversi: non concentrarli tutti nello stesso punto.',
          'Lascia asciugare all’aria per 30–60 secondi, senza strofinare né soffiare.',
          'Se vuoi profumare anche il tessuto, fallo adesso a 20–30 cm di distanza, meglio dall’interno.',
        ],
        sintesi: 'Meno spruzzi ma ben distribuiti battono sempre una nuvola concentrata.',
      },
      {
        fase: 'Dopo',
        tempo: 'Tutta la giornata',
        sottotitolo: 'Mantieni e conserva',
        passi: [
          'Non riapplicare prima di 5–6 ore: il naso si abitua (saturazione olfattiva) e rischi di esagerare.',
          'Per un ritocco usa un decant: un solo spruzzo leggero su nuca o polsi.',
          'Rimetti il tappo e conserva il flacone nella sua scatola, lontano da luce e fonti di calore.',
          'A fine giornata idrata la pelle: aiuterà la fragranza a durare meglio anche il giorno seguente.',
        ],
        sintesi: 'Il ritocco è un’eccezione, non una regola: meglio poco che troppo.',
      },
    ],
    regolaOro: {
      etichetta: 'Regola d’oro:',
      testo:
        'il profumo si applica dopo la crema idratante e prima dei gioielli. Se la pelle è molto secca, ripeti l’idratazione anche su collo e petto.',
    },
  },

  spruzzi: {
    colonnaContesto: 'Contesto',
    etichettaDove: 'Dove:',
    classi: [
      {
        id: 'leggere',
        titolo: 'Leggere',
        testo: 'Eau Fraîche, EDC e Body Mist: evaporano in fretta e si riapplicano durante la giornata.',
        conc: 'EDC',
        extra:
          'Valori per EDC. Eau Fraîche: uno spruzzo in meno; Body Mist: due in più (fino a 7–8 nello scenario sera/freddo).',
        punti: 'Polsi, piega del gomito, caviglie. Rinnova dopo 3–4 ore con un decant.',
      },
      {
        id: 'edt',
        titolo: 'Eau de Toilette',
        testo: 'Il quotidiano equilibrato, dalla mattina alla sera.',
        conc: 'EDT',
        extra: 'Ideale anche su pelle giovane o mista, che tende a “mangiare” il profumo più in fretta.',
        punti: 'Lati del collo, polsi, piega del gomito.',
      },
      {
        id: 'edp',
        titolo: 'EDP e Parfum',
        testo: 'Più concentrati e rotondi: bastano pochi spruzzi ben distribuiti.',
        conc: 'EDP',
        extra: 'Parfum: stessa dose dell’EDP, o uno spruzzo in meno se la scia è già marcata.',
        punti: 'Lati del collo, centro del petto, polsi.',
      },
      {
        id: 'extrait',
        titolo: 'Extrait e oli',
        testo: 'Il massimo della concentrazione: un tocco per punto, senza esagerare.',
        conc: 'Extrait',
        extra: 'Olio o attar: un tocco per punto con il roll-on, non nebulizzare; ottimo su pelle idratata.',
        punti: 'Lati del collo, dietro le orecchie, polsi (un tocco).',
      },
    ],
    comeLeggere: {
      etichetta: 'Come leggere le tabelle:',
      testo:
        'i valori valgono per pelle normale e sono un intervallo di partenza. Con pelle secca aggiungi uno spruzzo o un punto in più; con pelle grassa toglilo. In ufficio o con il caldo resta sul limite basso; la sera e con il freddo puoi salire al limite alto.',
    },
    strumento: {
      eyebrow: 'Strumento interattivo',
      titolo: 'Vuoi il numero esatto per un profumo del catalogo?',
      testo:
        'Il calcolatore combina concentrazione, pelle, clima e contesto e ti mostra anche dove distribuire gli spruzzi.',
      cta: 'Apri il calcolatore',
    },
  },

  tempistica: {
    titoloStagioni: 'Il calendario delle quattro stagioni',
    etichetteStagioni: {
      temperatura: 'Temperature',
      note: 'Note',
      dose: 'Dose',
    },
    stagioniGuida: [
      {
        label: 'Primavera',
        mesi: 'Marzo – Maggio',
        temperatura: '10–22 °C',
        note: 'Floreali verdi, agrumi delicati, muschi leggeri',
        dose: 'EDT o EDP leggero · 2–4 spruzzi',
        consiglio:
          'Riparti da fiori bianchi, rosa e note verdi; tieni l’EDP per le sere ancora fresche e l’EDT per il giorno.',
      },
      {
        label: 'Estate',
        mesi: 'Giugno – Agosto',
        temperatura: '24–38 °C',
        note: 'Agrumi, acquatiche, note saline, legni chiari',
        dose: 'EDC, EDT o Eau Fraîche · 2–4 spruzzi',
        consiglio:
          'Con il caldo l’evaporazione è rapida: meglio pochi spruzzi e un decant in borsa per un ritocco leggero nel pomeriggio.',
      },
      {
        label: 'Autunno',
        mesi: 'Settembre – Novembre',
        temperatura: '8–20 °C',
        note: 'Chypre, speziate, legnose, ambrate morbide',
        dose: 'EDT o EDP · 3–5 spruzzi',
        consiglio:
          'È la stagione delle sfumature: spezie dolci, patchouli, iris e legni si esprimono al meglio tra giornate miti e sere fresche.',
      },
      {
        label: 'Inverno',
        mesi: 'Dicembre – Febbraio',
        temperatura: '−5–10 °C',
        note: 'Ambrate, gourmand, cuoiate, speziate, legni scuri',
        dose: 'EDP, Parfum o Extrait · 2–4 spruzzi',
        consiglio:
          'Il freddo rallenta l’evaporazione ma la pelle secca trattiene meno: idrata bene e punta su cuore e fondo, senza concentrare tutto sul collo.',
      },
    ],
    titoloMatrice: 'Giorno e sera, contesto per contesto',
    colonneMatrice: {
      contesto: 'Contesto',
      giorno: 'Giorno',
      sera: 'Sera',
    },
    matriceMomento: [
      {
        contesto: 'Quotidiano',
        giorno: 'EDT fresco o muschiato, 2–3 spruzzi su collo e polsi.',
        sera: 'EDP leggero, 2–3 spruzzi su collo, petto e polsi.',
      },
      {
        contesto: 'Ufficio/Scuola',
        giorno: 'EDT o EDP discreto, 1–2 spruzzi. Meglio scia intima o moderata.',
        sera: 'Evita di riapplicare: al massimo un tocco leggero dopo il lavoro.',
      },
      {
        contesto: 'Appuntamento',
        giorno: 'EDP floreale o ambrato leggero, 2–3 spruzzi.',
        sera: 'Ambrati, gourmand o legnosi, 3–4 spruzzi su nuca e petto.',
      },
      {
        contesto: 'Sera/Eventi',
        giorno:
          'Poco indicato: scegli qualcosa di più deciso solo se l’evento inizia nel tardo pomeriggio.',
        sera: 'EDP, Parfum o Extrait, 3–5 spruzzi ben distribuiti; osa su nuca e petto.',
      },
      {
        contesto: 'Sport/Palestra',
        giorno: 'Eau Fraîche o Body Mist, 1–2 spruzzi dopo la doccia.',
        sera: 'EDT fresco o acquatico, 2 spruzzi: evita i profumi dolci sul corpo caldo.',
      },
      {
        contesto: 'Viaggio',
        giorno: 'EDT versatile, 2 spruzzi più un decant da 5–10 ml in bagaglio.',
        sera: 'EDP compatto, 2–3 spruzzi; porta con te solo formati da 100 ml o meno.',
      },
      {
        contesto: 'Cerimonia',
        giorno: 'EDP elegante, 2–3 spruzzi, testato almeno un giorno prima.',
        sera: 'EDP o Parfum, 3–4 spruzzi su punti coperti e nuca, senza esagerare.',
      },
    ],
    regolaPratica: {
      etichetta: 'Regola pratica:',
      testo:
        'la sera e con il freddo puoi salire di uno spruzzo; al mattino, in ufficio e con il caldo resta sul limite basso. In tutti i casi, evita di sommare profumo e deodorante intenso nella stessa zona.',
    },
  },

  abbinamenti: {
    titoloTessuti: 'Il profumo e i tessuti',
    tessuti: [
      {
        tessuto: 'Lana e cashmere',
        testo:
          'Trattengono il profumo a lungo e lo ammorbidiscono: ideali per ambrate, speziate e legnose. Spruzza dall’interno a 20–30 cm.',
      },
      {
        tessuto: 'Cotone',
        testo:
          'Supporto neutro e sicuro: va bene per quasi tutte le famiglie. Evita spruzzi troppo vicini per non lasciare aloni.',
      },
      {
        tessuto: 'Seta e lino',
        testo:
          'Fibre delicate e porose: rischio di aloni e macchie. Profuma l’interno del capo o usa una bruma senza alcol.',
      },
      {
        tessuto: 'Pelle e camoscio',
        testo:
          'Il profumo si fissa sul rivestimento e può macchiare: spruzza solo sull’interno, a distanza, dopo aver testato.',
      },
      {
        tessuto: 'Denim e gabardine',
        testo:
          'Tessuti compatti che trattengono bene: ottimi con EDT freschi e legnosi. Lava a rovescio per eliminare gli odori.',
      },
      {
        tessuto: 'Tessuti tecnici e sportivi',
        testo:
          'Trattengono sudore e odori: usa Eau Fraîche o Body Mist, evita i gourmand e gli ammorbidenti profumati.',
      },
    ],
    titoloLayering: 'Le sei regole del layering',
    regoleLayering: [
      'Parti dalla fragranza più leggera e sovrapponi quella più densa: dal fresco all’avvolgente.',
      'Resta nella stessa famiglia o scegli famiglie complementari: agrumi con muschio, rosa con patchouli, vaniglia con sandalo.',
      'Dimezza le dosi: 1–2 spruzzi per fragranza, distribuiti su punti diversi del corpo.',
      'Applica prima una base neutra (crema o olio), poi gli spruzzi: il profumo aderisce di più.',
      'Non usare più di due fragranze: con tre si perde il centro e resta una nota confusa.',
      'Testa sempre su carta o su un polso e attendi 10 minuti prima di spruzzare sull’intera persona.',
    ],
    comboSi: {
      titolo: 'Combinazioni che funzionano',
      elementi: [
        { a: 'Agrumi', b: 'Muschio bianco', perche: 'Freschezza pulita, ideale d’estate e in ufficio.' },
        { a: 'Rosa', b: 'Patchouli', perche: 'Chypre moderno ed elegante, da giorno o da sera.' },
        { a: 'Vaniglia', b: 'Sandalo', perche: 'Gourmand vellutato, perfetto nelle sere d’inverno.' },
        { a: 'Lavanda', b: 'Cumarina / fieno', perche: 'Fougère morbido, classico e rassicurante.' },
        { a: 'Incenso', b: 'Legno di cedro', perche: 'Legnoso meditativo, ottimo d’autunno.' },
      ],
    },
    comboNo: {
      titolo: 'Combinazioni da evitare',
      elementi: [
        { a: 'Cuoio', b: 'Note marine', perche: 'Il contrasto salino “sporca” la pelle scura e la rende amara.' },
        { a: 'Due gourmand', b: 'Vaniglia + pralina', perche: 'Sovraccarico dolce che satura il naso in pochi minuti.' },
        { a: 'Agrumi', b: 'Altri agrumi', perche: 'Le note di testa evaporano insieme: dopo un’ora non resta nulla.' },
        { a: 'Muschio bianco', b: 'Deodorante intenso', perche: 'Si sommano e creano un effetto “detergente” artificiale.' },
        { a: 'Oud', b: 'Fruttato dolce', perche: 'Difficile da bilanciare: il legno scuro copre la frutta o viceversa.' },
      ],
    },
  },

  conservazione: {
    regole: [
      {
        titolo: 'Lontano dalla luce',
        testo:
          'Mai alla luce diretta del sole o sotto lampade forti: i raggi UV accelerano l’ossidazione e cambiano il colore del liquido.',
      },
      {
        titolo: 'Temperatura stabile',
        testo:
          'Meglio tra 12 e 20 °C: sbalzi di calore (davanzale, termosifone, abitacolo dell’auto) rovinano le note più delicate.',
      },
      {
        titolo: 'Mai in bagno',
        testo:
          'Vapore e umidità penetrano nel tappo e favoriscono muffe e alterazioni. Scegli una camera o un armadio asciutto.',
      },
      {
        titolo: 'Flacone chiuso, nella sua scatola',
        testo:
          'Rimetti sempre il tappo e conserva la confezione originale: protegge dalla luce e limita il ricambio d’aria.',
      },
      {
        titolo: 'Evita trasferimenti inutili',
        testo:
          'Sposta il liquido in un decant solo quando serve, con contenitori puliti e asciutti. Evita plastica non adatta e siringhe riutilizzate.',
      },
      {
        titolo: 'Non tenerlo in mano o in tasca',
        testo:
          'Il calore corporeo accelera l’evaporazione e l’invecchiamento: usa il flacone solo per il tempo dello spruzzo.',
      },
    ],
    pao: {
      titolo: 'Dopo l’apertura: durata indicativa (PAO)',
      sottotitolo: 'Periodo di validità indicativo se il flacone è conservato correttamente.',
      colonne: {
        tipo: 'Tipo di fragranza',
        durata: 'Durata',
        note: 'Note',
      },
      righe: [
        {
          tipo: 'Eau Fraîche, EDC, EDT agrumati',
          durata: '6–12 mesi',
          nota: 'Le note di testa si ossidano prima: meglio finire il flacone entro l’anno.',
        },
        {
          tipo: 'EDT ed EDP floreali o acquatiche',
          durata: '18–24 mesi',
          nota: 'Controlla colore e odore a ogni cambio di stagione.',
        },
        {
          tipo: 'EDP, Parfum e ambrate legnose',
          durata: '24–36 mesi',
          nota: 'Con qualche mese di riposo si arrotondano, poi iniziano a perdere sfumature.',
        },
        {
          tipo: 'Extrait, oli e attar',
          durata: '3–5 anni',
          nota: 'Ben conservati durano anni; gli oli possono irrancidire se esposti all’aria.',
        },
      ],
    },
    segnali: {
      titolo: 'Segnali di alterazione',
      elementi: [
        'Colore più scuro, torbido o con sedimento sul fondo',
        'Odore pungente di alcol o di aceto appena aperto il tappo',
        'Sfumature scomparse: resta una sola nota piatta e stantia',
        'Residuo oleoso o appiccicoso sul collo del flacone o sul tappo',
        'Prestazioni dimezzate: il profumo sparisce in meno di un’ora',
      ],
      nota: 'Se noti anche uno solo di questi segnali, smetti di usare il profumo sulla pelle: puoi riutilizzarlo come profumatore per tessuti o ambienti, lontano da persone sensibili.',
    },
  },

  concentrazioni: {
    colonne: {
      concentrazione: 'Concentrazione',
      oli: 'Oli profumati',
      durata: 'Durata',
      scia: 'Scia',
      caratteristiche: 'Caratteristiche',
    },
    nota: 'Le percentuali sono indicative: la resa reale dipende anche dalle materie prime, dalla formula e dalla pelle. Una fragranza floreale al 12% può durare più di un’ambrata al 18%.',
  },

  glossario: {
    titolo: 'Glossario del profumo',
    voci: [
      {
        termine: 'Note di testa',
        definizione:
          'Le molecole più volatili, percepite nei primi 15–30 minuti: agrumi, erbe aromatiche, note verdi e fruttate leggere. Sono la prima impressione, ma anche la parte che svanisce prima.',
      },
      {
        termine: 'Note di cuore',
        definizione:
          'Il corpo della fragranza, tra i 30 minuti e le 3 ore: fiori, spezie morbide, frutti succosi. È il carattere che riconosci dopo che l’alcol è evaporato.',
      },
      {
        termine: 'Note di fondo',
        definizione:
          'Le molecole più pesanti e persistenti: legni, resine, muschi, vaniglia, ambra. Restano sulla pelle per ore e fissano le note precedenti.',
      },
      {
        termine: 'Dry-down',
        definizione:
          'L’evoluzione completa dalla testa al fondo. “Aspettare il dry-down” significa giudicare il profumo dopo 30–60 minuti, quando si è assestato sulla pelle.',
      },
      {
        termine: 'Sillage',
        definizione:
          'La scia che il profumo lascia dietro di sé in movimento: dal francese “sillage”, scia di una barca. Si misura in termini di presenza a distanza.',
      },
      {
        termine: 'Proiezione',
        definizione:
          'Il raggio d’azione della fragranza da ferma: quanto si sente a 30 cm, a un metro o a due metri. Può essere intima, moderata, marcata o intensa.',
      },
      {
        termine: 'Skin scent',
        definizione:
          'Una fragranza che resta aderente alla pelle e si percepisce solo da vicino. Spesso è un complimento: molti profumi diventano skin scent nelle ore finali.',
      },
      {
        termine: 'Fissativo',
        definizione:
          'Sostanza che rallenta l’evaporazione delle note più leggere. I più comuni sono muschi, ambra, resine e molecole sintetiche come l’Ambroxan.',
      },
      {
        termine: 'Macerazione',
        definizione:
          'Riposo del composto dopo l’assemblaggio, da poche settimane ad alcuni mesi, durante il quale le note si legano e l’odore diventa più rotondo.',
      },
      {
        termine: 'Tester',
        definizione:
          'Flacone destinato alla prova in negozio, spesso in confezione neutra e con prezzo inferiore. È lo stesso liquido del retail, salvo rarissime eccezioni.',
      },
      {
        termine: 'Decant',
        definizione:
          'Porzione di profumo trasferita in un flacone più piccolo, da 2 a 10 ml, per portarlo con sé o provarlo senza acquistare l’intera boccetta.',
      },
    ],
  },

  chiusura: {
    eyebrow: 'Metti in pratica la guida',
    titolo: 'Da leggere a fare, in un clic',
    schede: [
      { titolo: 'Calcolatore spruzzi', testo: 'Dose e punti di applicazione su misura.' },
      { titolo: 'Quiz olfattivo', testo: 'Sei domande per trovare la tua fragranza.' },
      { titolo: 'Catalogo', testo: 'Schede complete, prezzi e consigli d’uso.' },
    ],
  },
};
