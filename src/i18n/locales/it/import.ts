const importazione = {
  /* Etichetta di riga (prefisso dei messaggi) */
  'imp.riga': 'Riga {n}',

  /* Errori di validazione (normalizzaRecord) */
  'imp.errNome': '{riga}: manca il campo obbligatorio "nome".',
  'imp.errBrand': '{riga}: manca il campo obbligatorio "brand".',
  'imp.errFamiglia': '{riga} ({nome}): famiglia olfattiva mancante o non valida. Usa una tra: {famiglie}.',
  'imp.errConcentrazione':
    '{riga} ({nome}): concentrazione mancante o non valida. Usa: Eau Fraîche, EDC, EDT, EDP, Parfum, Extrait, Olio, Body Mist.',
  'imp.errNote': '{riga} ({nome}): inserisci almeno una nota tra testa, cuore e fondo.',

  /* Avvisi (normalizzaRecord e importaDaTesto) */
  'imp.avvTipoBrand': '{riga} ({nome}): tipo_brand assente o non riconosciuto, impostato su "Designer".',
  'imp.avvAnno': '{riga} ({nome}): anno assente, impostato su {anno}.',
  'imp.avvAccordi': '{riga} ({nome}): accordi assenti, generati automaticamente dalla famiglia.',
  'imp.avvFormatoNonValido': '{riga} ({nome}): un formato prezzi non valido è stato ignorato.',
  'imp.avvFormatoBlocco': '{riga} ({nome}): formato prezzi "{blocco}" non valido, ignorato.',
  'imp.avvPrezziGenerati':
    '{riga} ({nome}): formati prezzi generati automaticamente da un prezzo di riferimento di {prezzo}.',
  'imp.avvOccasioni': '{riga} ({nome}): occasioni assenti, impostato "Quotidiano".',
  'imp.avvIdDuplicato': '{riga} ({nome}): id "{id}" già presente, rinominato in "{nuovoId}".',

  /* Errori di lettura dell'input (parseIngresso) */
  'imp.errVuoto': 'Il contenuto è vuoto: incolla un JSON, un CSV oppure carica un file.',
  'imp.errJsonNonValido': 'JSON non valido: controlla virgole, parentesi e virgolette.',
  'imp.errJsonSenzaProfumi': 'Il JSON non contiene profumi: serve un array di oggetti (o { "profumi": [...] }).',
  'imp.errCsvVuoto': 'CSV vuoto o senza righe di dati: la prima riga deve contenere le intestazioni.',

  /* Valori predefiniti applicati ai profumi importati */
  'imp.nonDichiarato': 'Non dichiarato',
  'imp.descrizioneDefault': 'Composizione {famiglia} con note di {note}.',
  'imp.altFlacone': 'Flacone {nome} di {brand}',
  'imp.noteTessuti':
    'Sicuro sulla maggior parte dei tessuti: nebulizza a 15–20 cm e testa prima su seta, lino o capi bianchi molto delicati.',
  'imp.avvertenzaPolsi':
    "Non strofinare i polsi dopo l'applicazione: l'attrito scalda la formula e accelera l'evaporazione delle note di testa.",
  'imp.avvertenzaPelle':
    'Evita pelle appena rasata, depilata, irritata o lesa: l’alcol può causare bruciore e arrossamento.',
  'imp.avvertenzaOcchi': 'Non nebulizzare su occhi, viso e mucose: applica solo su cute integra e asciutta.',

  /* Canali di vendita predefiniti (generaFormati / normalizzaRecord) */
  'imp.canaleBoutiqueCatena': 'Boutique ufficiale / catena beauty',
  'imp.canaleFormatoFamiglia': 'Formato famiglia / comparatore online',
  'imp.canaleCampioncino': 'Campioncino ufficiale / sample',
  'imp.canaleDecant': 'Decant / sample da rivenditore specializzato',
  'imp.canaleProfumeria': 'Profumeria autorizzata / comparatore online',
  'imp.canaleTester': 'Tester senza scatola / rivenditore specializzato',
  'imp.canaleComparatore': 'Comparatore online generico',

  /* Note di layering predefinite */
  'imp.layering.muschioBianco': 'Muschio bianco',
  'imp.layering.cremaNeutraIdratante': 'Crema neutra idratante',
  'imp.layering.legniChiari': 'Legni chiari (cedro, vetiver)',
  'imp.layering.vanigliaLeggera': 'Vaniglia leggera',
  'imp.layering.legniCremosi': 'Legni cremosi (sandalo)',
  'imp.layering.irisPolveroso': 'Iris polveroso',
  'imp.layering.ambraGrigia': 'Ambra grigia',
  'imp.layering.vanigliaBourbon': 'Vaniglia bourbon',
  'imp.layering.legniSpeziati': 'Legni speziati',
  'imp.layering.incensoOBenzoino': 'Incenso o benzoino',
  'imp.layering.legniTostati': 'Legni tostati (sandalo, cedro)',
  'imp.layering.agrumiFreschi': 'Agrumi freschi',
  'imp.layering.vetiver': 'Vetiver',
  'imp.layering.patchouli': 'Patchouli',
  'imp.layering.rosa': 'Rosa',
  'imp.layering.lavanda': 'Lavanda',
  'imp.layering.legniSecchi': 'Legni secchi',
  'imp.layering.legnoDiCedro': 'Legno di cedro',
  'imp.layering.spezieDolci': 'Spezie dolci (cannella, cardamomo)',
  'imp.layering.legniScuri': 'Legni scuri',
  'imp.layering.ambra': 'Ambra',
  'imp.layering.isoESuper': 'Iso E Super',
  'imp.layering.florealiBianchi': 'Floreali bianchi',
  'imp.layering.vaniglia': 'Vaniglia',

  /* Stili outfit predefiniti */
  'imp.stili.casualPulito': 'Casual pulito',
  'imp.stili.smartCasual': 'Smart casual',
  'imp.stili.eleganteEstivo': 'Elegante estivo',
  'imp.stili.eleganteRomantico': 'Elegante romantico',
  'imp.stili.sartorialeMorbido': 'Sartoriale morbido',
  'imp.stili.cappottoEMaglia': 'Cappotto e maglia',
  'imp.stili.sartorialeSerale': 'Sartoriale serale',
  'imp.stili.eleganteInvernale': 'Elegante invernale',
  'imp.stili.totalBlack': 'Total black',
  'imp.stili.casualChic': 'Casual chic',
  'imp.stili.seraDInverno': 'Sera d’inverno',
  'imp.stili.streetwearCurato': 'Streetwear curato',
  'imp.stili.sportivoUrbano': 'Sportivo urbano',
  'imp.stili.sartorialeElegante': 'Sartoriale elegante',
  'imp.stili.ufficioFormale': 'Ufficio formale',
  'imp.stili.lookRetro': 'Look retrò',
  'imp.stili.seraleRilassato': 'Serale rilassato',
  'imp.stili.casualEstivo': 'Casual estivo',
  'imp.stili.sportivoPulito': 'Sportivo pulito',
  'imp.stili.chinosECamicia': 'Chinos e camicia',
  'imp.stili.bikerPelle': 'Biker / pelle',
  'imp.stili.sartorialeScuro': 'Sartoriale scuro',
  'imp.stili.seraleRockChic': 'Serale rock-chic',
  'imp.stili.minimalPulito': 'Minimal pulito',
  'imp.stili.loungewearCurato': 'Loungewear curato',
  'imp.stili.sartorialeAutunnale': 'Sartoriale autunnale',
  'imp.stili.seraleElegante': 'Serale elegante',
  'imp.stili.casualDiCarattere': 'Casual di carattere',
};
export default importazione;
