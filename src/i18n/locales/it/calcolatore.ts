const frammento = {
  /* Calcolatore — intestazione pagina */
  'calc.titoloDocumento': 'Calcolatore Spruzzi — Sillage',
  'calc.eyebrow': 'Strumento pratico',
  'calc.titoloPrima': 'Calcolatore di',
  'calc.titoloEnfasi': 'spruzzi',
  'calc.titoloDopo': '',
  'calc.introduzione':
    'Quante nebulizzate servono davvero? Il calcolo combina concentrazione, tipo di pelle, clima e contesto. Puoi partire dalla sola concentrazione oppure scegliere un profumo del catalogo per usare la sua scheda dedicata. Il risultato include dose, distribuzione sui punti del corpo e consigli pratici.',
  'calc.aria.interattivo': 'Calcolatore interattivo',

  /* Parametri */
  'calc.parametri': 'Parametri',
  'calc.azzera': 'Azzera',

  /* Profumo del catalogo */
  'calc.profumo.etichetta': '1 · Profumo del catalogo (opzionale)',
  'calc.profumo.nessuno': 'Nessuno — stima dalla concentrazione',
  'calc.profumo.opzione': '{brand} — {nome} ({concentrazione})',
  'calc.profumo.usoPrima': 'Uso la scheda di',
  'calc.profumo.usoDopo': '({concentrazione}).',
  'calc.profumo.scheda': 'Scheda',
  'calc.profumo.senzaNota':
    'Senza profumo il calcolo usa le dosi standard della concentrazione. Scegliendone uno, la dose segue la sua scia e i suoi punti consigliati.',

  /* Concentrazione */
  'calc.concentrazione.legenda': '2 · Concentrazione',
  'calc.concentrazione.info': '{nome}: {oli} di oli · durata tipica {durata} · scia {scia}.',

  /* Tipo di pelle */
  'calc.pelle.legenda': '3 · Tipo di pelle',
  'calc.pelle.secca': 'Secca',
  'calc.pelle.seccaHint': 'Trattiene meno: serve idratare e +1 spruzzo',
  'calc.pelle.normale': 'Normale',
  'calc.pelle.normaleHint': 'Dose standard del range',
  'calc.pelle.grassa': 'Mista / grassa',
  'calc.pelle.grassaHint': 'Il sebo fissa ma scalda: −1 spruzzo',

  /* Clima */
  'calc.clima.legenda': '4 · Clima',
  'calc.clima.caldo': 'Caldo',
  'calc.clima.caldoHint': 'Estate, ambienti afosi, > 26 °C',
  'calc.clima.mite': 'Mite',
  'calc.clima.miteHint': 'Primavera e autunno, 15–25 °C',
  'calc.clima.freddo': 'Freddo',
  'calc.clima.freddoHint': 'Inverno, < 12 °C',
  'calc.temp.caldo': '> 26 °C',
  'calc.temp.mite': '15–25 °C',
  'calc.temp.freddo': '< 12 °C',

  /* Contesto */
  'calc.contesto.legenda': '5 · Contesto',
  'calc.contesto.ufficio': 'Spazi chiusi · Studio / Lavoro',
  'calc.contesto.ufficioHint': 'Scia discreta, rispetto per chi condivide lo spazio',
  'calc.contesto.quotidiano': 'Quotidiano · Tempo libero',
  'calc.contesto.quotidianoHint': 'Dose equilibrata per la giornata',
  'calc.contesto.sera': 'Sera · All’aperto',
  'calc.contesto.seraHint': 'Puoi osare di più, soprattutto su nuca e petto',

  /* Risultato */
  'calc.risultato.doseConsigliata': 'Dose consigliata',
  'calc.risultato.spruzzo_one': 'spruzzo',
  'calc.risultato.spruzzo_other': 'spruzzi',
  'calc.risultato.sintesi': '{spruzzi} · {contesto} · clima {clima}',
  'calc.risultato.pelle': 'Pelle {pelle}',
  'calc.risultato.scheda': 'Scheda {nome}',
  'calc.risultato.schedaConcentrazione': 'Scheda concentrazione',
  'calc.bodymap.titolo': 'Dove applicarlo',
  'calc.bodymap.descrizione': 'Punti consigliati: {punti}',

  /* Distribuzione */
  'calc.distribuzione.titolo': 'Distribuzione suggerita',
  'calc.distribuzione.ripartizioneSingola_one': 'Come ripartire {n} spruzzo sui punti consigliati.',
  'calc.distribuzione.ripartizioneSingola_other': 'Come ripartire {n} spruzzi sui punti consigliati.',
  'calc.distribuzione.ripartizioneIntervallo_one':
    'Come ripartire l’{min}–{max} spruzzo sui punti consigliati.',
  'calc.distribuzione.ripartizioneIntervallo_other':
    'Come ripartire i {min}–{max} spruzzi sui punti consigliati.',
  'calc.distribuzione.facoltativo_one': '{n} facoltativo',
  'calc.distribuzione.facoltativo_other': '{n} facoltativi',
  'calc.spruzziConNumero_one': '{n} spruzzo',
  'calc.spruzziConNumero_other': '{n} spruzzi',
  'calc.spruzziIntervallo_one': '{min}–{max} spruzzo',
  'calc.spruzziIntervallo_other': '{min}–{max} spruzzi',

  /* Consigli */
  'calc.consigli.titolo': 'Consigli per la tua situazione',

  /* Matrice rapida */
  'calc.matrice.eyebrow': 'Matrice rapida · {concentrazione}',
  'calc.matrice.titolo': 'Contesto × Clima',
  'calc.matrice.sottotitolo':
    'Valori indicativi per pelle normale (in spruzzi). Tocca una cella per aggiornare il calcolo.',
  'calc.matrice.caption':
    'Matrice spruzzi per contesto e clima, concentrazione {concentrazione}, pelle normale',
  'calc.matrice.colContesto': 'Contesto',
  'calc.matrice.ariaCella': '{contesto}, clima {clima}: {dose}',
  'calc.matrice.nota':
    'La matrice usa la formula standard per concentrazione e pelle normale. Se hai selezionato un profumo o una pelle secca/grassa, il risultato principale qui sopra è già personalizzato.',

  /* Come nasce il calcolo */
  'calc.metodo.eyebrow': 'Metodo',
  'calc.metodo.titolo': 'Come nasce il calcolo',
  'calc.metodo.sottotitolo':
    'Quattro fattori spostano la dose in su o in giù. Il calcolatore li somma alla base della concentrazione e poi distribuisce gli spruzzi sui punti giusti.',
  'calc.metodo.concentrazione.titolo': 'Concentrazione',
  'calc.metodo.concentrazione.testo':
    'Da 1 tocco per Extrait e oli fino a 5–6 nebulizzate per acque leggere e body mist. Più oli significano più persistenza e meno quantità necessaria.',
  'calc.metodo.clima.titolo': 'Clima',
  'calc.metodo.clima.testo':
    'Il caldo accelera l’evaporazione e amplifica la proiezione: −1 spruzzo. Il freddo rallenta la diffusione: +1 spruzzo e punti coperti.',
  'calc.metodo.contesto.titolo': 'Contesto',
  'calc.metodo.contesto.testo':
    'In spazi chiusi si resta sul limite basso (−1). La sera o all’aperto si può salire (+1) aggiungendo nuca e centro del petto.',
  'calc.metodo.pelle.titolo': 'Pelle',
  'calc.metodo.pelle.testo':
    'La pelle secca trattiene meno: idratare e aggiungere uno spruzzo. La pelle grassa fissa di più ma scalda la fragranza: −1 spruzzo.',
  'calc.notaBene': 'Nota bene.',
  'calc.notaFinale':
    'Le stime del calcolatore sono un punto di partenza: dopo i primi utilizzi annota come reagisce la tua pelle e aggiusta di conseguenza.',

  /* Consigli generati da consigliPer() */
  'calc.consiglio.pelleSecca':
    'Pelle secca: applica una crema neutra e aspetta qualche minuto prima del profumo; la fragranza aderisce di più e sale meno di scatto.',
  'calc.consiglio.pelleGrassa':
    'Pelle mista o grassa: il sebo trattiene la fragranza ma il calore la fa evolvere in fretta; parti dal limite basso e rinnova con un decant.',
  'calc.consiglio.pelleNormale':
    'Pelle normale: parti dal valore centrale del range e osserva come evolve dopo la prima ora.',
  'calc.consiglio.climaCaldo':
    'Caldo: evapora in fretta ma dosi alte saturano l’aria — pochi spruzzi, pelle idratata e un ritocco leggero nel pomeriggio.',
  'calc.consiglio.climaFreddo':
    'Freddo: la pelle trattiene meno; privilegia i punti coperti dai vestiti e usa il limite alto del range.',
  'calc.consiglio.climaMite':
    'Clima mite: le dosi standard esprimono bene il carattere della fragranza.',
  'calc.consiglio.contestoUfficio':
    'Spazi chiusi: resta sul limite basso e preferisci polsi e piega del gomito, lontano dal viso di chi ti sta davanti.',
  'calc.consiglio.contestoQuotidiano':
    'Quotidiano: dose media e rinnovo solo dopo 5–6 ore, senza sovrapporre fragranze diverse.',
  'calc.consiglio.contestoSera':
    'Sera o all’aperto: puoi salire al limite alto del range, aggiungendo nuca e centro del petto per una scia avvolgente.',
  'calc.consiglio.concentrazioneAlta':
    'Concentrazione alta: un tocco per punto è quasi sempre sufficiente, soprattutto su pelle idratata.',
  'calc.consiglio.concentrazioneLeggera':
    'Concentrazione leggera: nebulizza a 15–20 cm e riapplica dopo 3–4 ore.',
  'calc.consiglio.tessuti': 'Tessuti: {nota}',

  /* BodyMap */
  'bodymap.aria': 'Mappa dei punti di applicazione sul corpo',
  'bodymap.etichetta.retro': '{label} (zona posteriore)',
  'bodymap.etichetta.consigliato': '{label} — consigliato',
  'bodymap.tooltip': '{label} — {zona}',
  'bodymap.legenda.consigliato': 'Consigliato',
  'bodymap.legenda.facoltativo': 'Facoltativo',
  'bodymap.legenda.zonaPosteriore': 'Zona posteriore',
};

export default frammento;
