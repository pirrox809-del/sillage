# Sillage — Atlante del Profumo

Enciclopedia editoriale del profumo e guida pratica alla routine olfattiva, multilingua (italiano predefinito + 8 lingue) e lato client.
Il progetto riunisce un catalogo avanzato di **374 fragranze reali** (73 maison, 152 profumieri, 12 famiglie olfattive), dashboard dedicate per ogni profumo, una guida in 8 capitoli, un calcolatore di spruzzi, un quiz olfattivo, il confronto tra profumi e uno spazio personale con importazione di nuovi dati da CSV/JSON.

Non ci sono account né backend: preferiti, collezione, confronto, checklist e profumi importati vivono nel `localStorage` del browser.

---

## Funzionalità

### Catalogo (`#/catalogo`)
- Hero con **rastrelliera interattiva dei flaconi**: 9 profumi selezionati appesi a un binario in ottone, con fisica di oscillazione, trascinamento lungo il binario (desktop), carosello touch con swipe e pallini (mobile), autoplay, navigazione da tastiera e dettaglio con rotazione fronte/retro e link diretto alla scheda completa.
- Ricerca istantanea con debounce (nome, brand, note, profumiere, descrizione).
- Card macro-categoria per famiglia olfattiva, ordinamento e contatore dinamico dei risultati.
- Filtri combinabili: fascia di prezzo, prezzo totale e €/ml (slider), 8 concentrazioni, brand con ricerca e raggruppamento alfabetico + tipo brand, famiglia e sottofamiglia, note da includere/escludere, stagioni e clima, 7 occasioni, genere percepito, longevità, scia, intervallo anni, profumiere.
- 9 ordinamenti, chip dei filtri attivi, reset, caricamento progressivo (24 card iniziali + pulsante "Carica altre" e caricamento automatico via `IntersectionObserver`).
- Stato di ricerca e filtri sincronizzato con i parametri dell'URL (condivisibile e ricaricabile).

### Scheda profumo (`#/profumo/:id`)
- Hero con **foto ad alta risoluzione del flacone** (src/components/BottleStage.tsx + BottleImage), solo in questa pagina: cornice 4:5 con angoli arrotondati, alone del colore accento, ombra a terra e foto WebP 1280×1600 (90% della cornice, ombra morbida), badge in alto a sinistra, didascalia e pulsante zoom in basso; senza fotografia, o se non carica, resta la silhouette SVG procedurale di BottleImage. Azioni rapide (preferiti, confronto, posseduto, wishlist).
- Tabella formati/prezzi con €/ml calcolato, canale consigliato, checklist di autenticità (persistente) e nota sui prezzi indicativi.
- Piramide olfattiva, barre degli accordi ponderati, timeline 0–8+ ore, indicatori di longevità/scia/versatilità/qualità-prezzo/valutazione, radar stagionale, equilibrio giorno/notte, occasioni.
- Guida d'uso interattiva: mappa corporea SVG cliccabile, selettore 3×3 di spruzzi (contesto × clima), "dove NON metterlo", note tessuti.
- Stili outfit, note di layering e 3 alternative dello stesso catalogo.

### Routine & Guida (`#/routine`)
- 8 capitoli editoriali: dove metterlo, dove NON metterlo (8 errori comuni), routine prima/durante/dopo, quanti spruzzi, quando metterlo, abbinamenti, conservazione, concentrazioni.
- Indice laterale con scrollspy su desktop, barra capitoli scorrevole su mobile, glossario in 11 voci e mappa corporea interattiva.

### Calcolatore Spruzzi (`#/calcolatore`)
- Profilo generico: concentrazione + clima + contesto + tipo di pelle.
- Modalità "catalogo": scegli un profumo e ottieni la dose consigliata dalla sua scheda, corretta per il tipo di pelle.

### Quiz Olfattivo (`#/quiz`)
- 6 domande su famiglia, stagioni, occasioni, intensità, note gradite e note da evitare.
- Risultati del catalogo ordinati per percentuale di affinità, con profilo riassuntivo e barra di compatibilità.

### Confronta (`#/confronta`)
- Da 2 a 4 profumi fianco a fianco: tabella comparativa, note in comune evidenziate, radar stagionale e sintesi automatica (ideale per, punti di forza, aspetti da tenere presente).
- Selettore con ricerca, stato persistente.

### La Mia Collezione (`#/collezione`)
- Tab "Tutti", "Preferiti", "Posseduti", "Wishlist" e "Strumenti e import", sincronizzate con `?tab=`.
- Copertura dei posseduti per famiglia, stagione, occasione e fascia di prezzo; valore stimato e budget di partenza per la wishlist.
- Importazione in-app di CSV/JSON (file o testo incollato, anteprima con pronte/errori/avvisi), download del modello CSV, esportazione dati personali e profumi importati, rimozione dei profumi importati.

### Trasversale
- Tema chiaro/scuro con persistenza e preferenza di sistema come default; nell'header l'interruttore è lo **Sky Toggle** (sole/luna, nuvole e stelle) in `src/components/ui/sky-toggle.tsx`.
- Sfondo animato su tutte le pagine: **Flow Field Background** (`src/components/ui/flow-field-background.tsx`), campo di flusso su canvas con corpuscoli che seguono una sinusoide, repulsione del puntatore, scia a dissolvenza trasparente e colori presi dalle variabili del tema (`--c-ink`, `--c-brass`, `--c-sage`); densità proporzionale all'area visibile, pausa a scheda nascosta, fotogramma fermo con `prefers-reduced-motion` e nessuna chiamata di rete.
- Bottoni del sito nel materiale **Liquid Glass** (`src/components/ui/liquid-glass-button.tsx` e `.css`): le classi `.btn-primary`, `.btn-brass`, `.btn-outline` e `.icon-btn` ricevono velo di vetro, riflessi interni e filtro SVG `#container-glass` (montato una volta in `App.tsx`), con varianti per tema chiaro/scuro, stati hover/pressione e disattivazione delle trasformazioni con `prefers-reduced-motion`. Il componente `LiquidButton` (`variant`, `size`, `href`) copre i casi dichiarativi; chip, bottoni ghost, Sky Toggle e il selettore del tema restano invariati.
- Header sticky con contatori per confronto e collezione, menu mobile, footer con note editoriali.
- Accessibilità: contrasti WCAG AA, etichette `aria`, focus visibile, modali e filtri da tastiera, skip link, supporto a `prefers-reduced-motion`.
- **Multilingua**: interfaccia, schede, guida Routine e metadati tradotti in 9 lingue (italiano, inglese, francese, spagnolo, tedesco, portoghese, arabo, giapponese, cinese semplificato), con arabo RTL.

### Lingue e i18n

- Selettore lingua nell'header (desktop) e nel menu mobile (`src/components/LanguageSwitcher.tsx`): griglia a discesa con navigazione da tastiera (frecce, Home/End, Esc), nomi nativi, stato attivo `aria-selected`.
- Lingua salvata in `localStorage` (`sillage.lingua`); `LanguageProvider` aggiorna `<html lang>`, `dir`, `data-lang`, titolo documento e formattazione numerica/valuta (`Intl.NumberFormat`). Uno script in `index.html` applica lingua e direzione prima del primo paint per evitare flash.
- Predefinito: italiano. Lingue: `it`, `en`, `fr`, `es`, `de`, `pt`, `ar` (RTL), `ja`, `zh`. I font Google includono Noto Sans Arabic/JP/SC per gli alfabeti non latini.
- Struttura:
  - `src/i18n/config.ts` — elenco lingue, codici BCP 47, direzione.
  - `src/i18n/locales/it/*.ts` — dizionario italiano suddiviso per area (comune, catalogo, filtri, dashboard, quiz, calcolatore, confronta, collezione, import, routine, grafici). È la fonte delle chiavi (`Chiavi`).
  - `src/i18n/locales/<lang>.ts` — dizionario dell'interfaccia per ciascuna lingua.
  - `src/i18n/content/_sorgente.json` — elenco canonico delle 1183 frasi dei dati/metadati e delle 374 descrizioni brevi (chiavi = testo italiano).
  - `src/i18n/content/frasi.<lang>.ts`, `descrizioni.<lang>.ts`, `<lang>.ts` — traduzioni dei contenuti.
  - `src/i18n/content/routine.<lang>.ts` — contenuti editoriali della guida Routine; il modello tipizzato `ContenutiRoutine` e la versione italiana (`ROUTINE_IT`) vivono in `src/data/routine.ts`.
- API: `useI18n()` restituisce `{ lingua, info, lingue, setLingua, t, tl, td, routine }`. `t(chiave, vars)` traduce l'interfaccia con plurali `Intl.PluralRules` (`chiave_one` / `chiave_other`); `tl(frase)` traduce una frase canonica dei dati; `td(id, fallback)` traduce le descrizioni brevi. Le funzioni pure di modulo (`t`, `tl`, `td`, `getLingua`) sono usate da `src/lib/*`.
- I valori canonici di dati e URL (famiglie, stagioni, occasioni, concentrazioni, id) restano in italiano: viene tradotto solo il testo mostrato.
- Script di manutenzione:
  - `scripts/estrai-contenuti.ts` (compilato con esbuild e lanciato con Node) — rigenera `_sorgente.json` da dataset e metadati.
  - `node scripts/controlla-chiavi.mjs` — verifica che ogni `t('...')` statico esista nel dizionario italiano.
  - `node scripts/controlla-frasi.mjs` — verifica che ogni `tl('...')` letterale sia in `_sorgente.json`.
  - `node scripts/verifica-i18n.mjs [--verbose] [--lang=xx]` — copertura per lingua: chiavi UI mancanti, segnaposto errati, frasi/descrizioni mancanti, struttura Routine.
  - `node scripts/prepara-traduzioni.mjs` / `node scripts/traduci-tutto.mjs --lang=xx` — preparazione dei file e traduzione assistita build-time (nessuna chiamata a runtime; i file generati sono statici e versionabili).
- Per aggiungere una lingua: aggiungere la voce in `src/i18n/config.ts`, creare `locales/<lang>.ts` e i file in `content/` (frasi, descrizioni, routine), registrarla in `locales/index.ts`, `content/index.ts`, `ROUTINE_LINGUE` in `i18n/index.tsx` e nello script pre-paint in `index.html`, poi eseguire `node scripts/verifica-i18n.mjs --lang=<lang>` e `npm run build`.

---

## Stack

| Ambito | Tecnologia |
| --- | --- |
| Build | Vite 7 |
| UI | React 19 + TypeScript (strict, `noUnusedLocals`, `noUnusedParameters`) |
| Stile | Tailwind CSS 3.4, token colore via variabili CSS |
| Icone | lucide-react |
| Grafici | Recharts (caricato in chunk separato) |
| Routing | Router hash custom (`src/lib/router.ts`) |

## Avvio rapido

Requisiti: Node.js ≥ 20.19 (oppure ≥ 22.12) e npm.

```bash
npm install
npm run dev        # server di sviluppo su http://localhost:5173
npm run build      # type-check + build di produzione in dist/
npm run preview    # anteprima della build di produzione
```

Lo script `build` esegue `tsc --noEmit && vite build`: la build fallisce se il type-check non è pulito.

### Deploy
La build è statica e usa percorsi relativi (`base: './'`) con routing hash: `dist/` può essere pubblicata su qualsiasi hosting statico (GitHub Pages, Netlify, Vercel, bucket S3, server Nginx) senza regole di rewrite.

---

## Struttura del progetto

```text
sillage/
├─ index.html                    # shell HTML, script anti-flash del tema, font
├─ public/
│  ├─ profumi/                   # 374 foto reali dei flaconi (WebP 1280×1600, sfondo trasparente)
│  ├─ favicon.svg
│  └─ robots.txt
├─ scripts/
│  ├─ genera-dataset.mjs         # rigenera il catalogo dai seed + manifest immagini
│  ├─ import-fragrances.mjs      # CLI di importazione CSV/JSON
│  ├─ seed/parte-1..13.json      # dati sorgente editoriali
│  ├─ seed/immagini.json         # manifest immagini reali (file, alt, fonte, scheda)
│  ├─ esempi/                    # import-esempio.csv, import-esempio.json
│  └─ estrai-contenuti.ts, verifica-i18n.mjs, controlla-chiavi.mjs,
│     controlla-frasi.mjs, prepara-traduzioni.mjs, traduci-tutto.mjs
├─ src/
│  ├─ main.tsx / App.tsx         # bootstrap, guscio, routing
│  ├─ index.css                  # Tailwind + token colore + componenti
│  ├─ types/fragrance.ts         # tipi del dominio
│  ├─ i18n/
│  │  ├─ config.ts               # lingue, locale BCP 47, direzione RTL
│  │  ├─ index.tsx               # LanguageProvider, useI18n, t / tl / td
│  │  ├─ locales/it/*.ts         # dizionario italiano (chiavi canoniche)
│  │  ├─ locales/<lang>.ts       # dizionari interfaccia (en, fr, es, de, pt, ar, ja, zh)
│  │  └─ content/                # frasi, descrizioni e routine localizzate
│  ├─ data/
│  │  ├─ fragrances.json         # catalogo (array di profumi)
│  │  ├─ index.ts                # export CATALOGO_BASE
│  │  ├─ routine.ts              # ContenutiRoutine + ROUTINE_IT (guida)
│  │  └─ metadati.ts             # etichette, costanti, colori famiglia
│  ├─ lib/
│  │  ├─ router.ts               # hash router + query params
│  │  ├─ filters.ts              # filtro, ordinamento, serializzazione URL
│  │  ├─ fragrance.ts            # helper di dominio (prezzi, note, affinità…)
│  │  ├─ importer.ts             # motore di normalizzazione CSV/JSON + modello CSV
│  │  └─ utils.ts                # utilità (cn, formatEuro, slug, hash…)
│  ├─ store/AppStore.tsx         # stato globale + persistenza localStorage
│  ├─ components/                # Header, Footer, FilterPanel, FragranceCard,
│  │  │                          # BottleImage, BottleStage, BodyMap, charts,
│  │  │                          # ImportModal, ui…
│  │  └─ ui/                      # product-rail-gallery (hero, @dhxwhy), sky-toggle
│  │                             # (@ravikatiyar162), flow-field-background (@jahed),
│  │                             # liquid-glass-button (@designali-in)
│  └─ pages/                     # Catalogo, Dashboard, Routine, Calcolatore,
│                                # Quiz, Confronta, Collezione, NonTrovata
└─ tailwind.config.js / vite.config.ts / tsconfig.json
```

---

## Dati del catalogo

`src/data/fragrances.json` è un **array** di oggetti profumo. Il file è generato da `npm run genera-dati` a partire dai seed editoriali, ma può essere modificato o esteso con la CLI di importazione.

Campi principali di ogni profumo:

| Campo | Tipo | Note |
| --- | --- | --- |
| `id` | string | slug univoco (es. `dior-sauvage-edp`) |
| `nome`, `brand` | string | nome della fragranza e maison |
| `tipo_brand` | `Nicchia \| Designer \| Storico \| Indie \| Economico` | |
| `anno` | number | anno di uscita |
| `profumiere` | string | naso |
| `genere_percepito` | `Unisex \| Maschile \| Femminile` | |
| `fascia_prezzo` | `Lusso \| Designer \| Medio \| Economico` | fascia editoriale |
| `concentrazione` | `Eau Fraîche \| EDC \| EDT \| EDP \| Parfum \| Extrait \| Olio \| Body Mist` | |
| `famiglia_principale` | `Agrumata \| Floreale \| Legnosa \| Ambrata \| Gourmand \| Aromatica \| Chypre \| Fougère \| Acquatica \| Cuoiata \| Muschiata \| Speziata` | |
| `sottofamiglia`, `descrizione_breve` | string | |
| `immagine` | `{ url, alt, colore_accento }` | `url` = `./profumi/<id>.webp`; se vuoto o non caricabile → fallback SVG `BottleImage` |
| `piramide` | `{ testa[], cuore[], fondo[] }` | note olfattive |
| `accordi_principali` | `{ nome, peso }[]` | pesi 0–100 |
| `metriche` | `{ longevita_ore_min, longevita_ore_max, punteggio_longevita, scia, punteggio_scia, proiezione, versatilita, rapporto_qualita_prezzo, valutazione_media }` | scia: `Intima \| Moderata \| Marcata \| Intensa` |
| `stagioni` | `{ primavera, estate, autunno, inverno }` | punteggi 0–100 |
| `giorno_vs_notte` | `{ giorno, notte }` | punteggi 0–100 |
| `occasioni` | string[] | `Quotidiano \| Ufficio/Scuola \| Sera/Eventi \| Appuntamento \| Sport/Palestra \| Viaggio \| Cerimonia` |
| `prezzi_formati` | `{ formato_ml, tipo, fascia_min, fascia_max, nota_canale }[]` | tipo: `Retail \| Tester \| Decant \| Sample` |
| `guida_uso` | `{ punti_consigliati[], spruzzi{}, dove_non_metterlo[], note_tessuti }` | punti: `lati_collo \| polsi \| piega_gomito \| centro_petto \| nuca \| dietro_orecchie \| caviglie` |
| `abbinamenti` | `{ stili_outfit[], note_layering[], alternative_id[] }` | |
| `popolarita` | number (opzionale) | usata dall'ordinamento predefinito |
| `_custom` | boolean (opzionale) | presente solo sui profumi importati dall'utente |

### Script dati

```bash
npm run genera-dati
```

Rigenera `src/data/fragrances.json` partendo da `scripts/seed/parte-*.json`, completando automaticamente formati/prezzi indicativi, metriche derivate, guida d'uso, avvertenze, abbinamenti e 3 alternative di catalogo. Durante la generazione legge `scripts/seed/immagini.json`, verifica che ogni immagine esista in `public/` e che non ci siano voci orfane, poi scrive `immagine.url` (`./profumi/<id>.webp`) e `immagine.alt`. Senza manifest o per profumi non presenti, resta il fallback `immagineUrl` del seed (o il disegno SVG).

```bash
npm run importa -- --file <file.csv|file.json> [opzioni]
```

| Opzione | Descrizione |
| --- | --- |
| `-f, --file <file>` | file CSV o JSON da importare (obbligatorio) |
| `-o, --out <file>` | JSON di destinazione (default `src/data/fragrances.json`) |
| `--sovrascrivi` | sostituisce i profumi con lo stesso `id` invece di saltarli |
| `-h, --aiuto` | mostra la guida |

Comportamento: gli `id` già presenti vengono **saltati** (o sostituiti con `--sovrascrivi`); gli errori di riga vengono segnalati ma le righe valide vengono comunque importate. Esempi pronti in `scripts/esempi/`.

---

## Immagini reali e rastrelliera

### Foto dei flaconi (`public/profumi/`)
- 374 immagini WebP 1280×1600 con sfondo trasparente, ricavate dai master del packaging ufficiale (ridimensionate con filtro Lanczos e leggera maschera di contrasto) e **ancorate in alto** (il tappo combacia con il binario della rastrelliera).
- Provenienza tracciata in `scripts/seed/immagini.json` (una voce per `id`): `file`, `alt`, `fonte`, `fonteUrl`, `scheda` (URL della scheda informativa) e `idFragrantica` quando disponibile. 373 foto provengono dal CDN di Fragrantica, la foto di Roger & Gallet dal CDN Mesoigner (scheda su rocade.fr).
- `npm run genera-dati` collega il manifest al dataset: ogni scheda ha `immagine.url = "./profumi/<id>.webp"`, `immagine.alt` descrittivo e `immagine.colore_accento`. Le immagini sono usate a fini illustrativi ed editoriali; marchi e packshot appartengono ai rispettivi proprietari.
- `BottleImage` mostra la foto reale ovunque (catalogo, confronto, collezione, quiz) con fallback automatico alla silhouette SVG se il file manca o non si carica; nella scheda profumo l'hero usa `BottleStage` (stessa foto in cornice 4:5 con alone del colore accento, ombra a terra e zoom) e ricade sulla silhouette SVG quando la foto manca o non carica.

### Componente rastrelliera (`src/components/ui/product-rail-gallery.tsx`)
- Adattamento di **Product Rail Gallery – Fashion Store Hero Section** di [@dhxwhy](https://21st.dev/@dhxwhy/components/product-rail-gallery) (21st.dev, licenza MIT).
- Del componente originale restano fisica del binario, rotazione in prospettiva, trascinamento, carosello touch, autoplay con stop all'interazione, navigazione da tastiera, modale di dettaglio con animazione di apertura/chiusura e focus trap.
- Adattamenti per Sillage: elementi solo fotografici (`ProfumoRailItem`), etichette in italiano, token colore del tema (`bg-surface`, `text-ink`, `border-line`, `ring-brass`…), binario in ottone con `color-mix`, retro ruotato senza specchiatura quando non esiste una foto del retro, CTA verso `#/profumo/:id`, layout del dettaglio compatto su mobile e supporto completo a `prefers-reduced-motion`.
- Usato in `src/pages/Catalogo.tsx` come hero del catalogo con 9 flaconi curati (etichetta prezzo, dettagli di famiglia/concentrazione/anno/prezzo, descrizione).

---

## Importazione in-app

Da **La Mia Collezione → Strumenti e import → Apri importazione** (oppure dal pulsante nella hero della collezione):

1. Trascina o scegli un file `.csv`/`.json` (massimo 2 MB) oppure incolla il contenuto nel riquadro di testo; il formato può essere rilevato automaticamente.
2. **Analizza contenuto** mostra l'anteprima: profumi pronti, errori e avvisi (campi generati automaticamente, id rinominati, ecc.).
3. **Importa** salva i profumi in `sillage.catalogo-custom`: saranno subito ricercabili nel catalogo con badge "Importato" e scheda completa, senza modificare il catalogo editoriale.
4. In caso di `id` duplicato l'import in-app rinomina automaticamente (`-2`, `-3`, …).

Strumenti disponibili nella scheda: **Scarica modello CSV** (intestazioni + riga di esempio), **Esporta dati personali** (backup JSON con preferiti, collezione, confronto, checklist e profumi importati), **Esporta profumi importati** (file ri-importabile) e rimozione dei singoli profumi importati.

### Formato JSON

Sono accettati: un array di oggetti, `{ "profumi": [...] }` e l'output di "Esporta profumi importati".
Obbligatori: `nome`, `brand`, `famiglia_principale`, `concentrazione` e almeno una nota nella piramide. Tutti gli altri campi hanno valori predefiniti sensati; con il solo `prezzo_100ml` vengono generati formati, fascia e metriche mancanti. Esempio minimale:

```json
[
  {
    "nome": "Lino Chiaro",
    "brand": "Atelier Esempio",
    "famiglia_principale": "Agrumata",
    "concentrazione": "EDT",
    "piramide": { "testa": ["Limone", "Bergamotto"], "cuore": ["Neroli"], "fondo": ["Muschio bianco"] },
    "prezzo_100ml": 58
  }
]
```

Lo schema completo è mostrato in `scripts/esempi/import-esempio.json`.

### Formato CSV

- Prima riga con le intestazioni, separatore di colonna `;`, elenchi separati da `|`.
- Modello scaricabile dall'app (30 colonne): `id`, `nome`, `brand`, `tipo_brand`, `anno`, `profumiere`, `genere_percepito`, `concentrazione`, `famiglia_principale`, `sottofamiglia`, `descrizione_breve`, `testa`, `cuore`, `fondo`, `accordi`, `stagioni`, `giorno_notte`, `occasioni`, `punti_consigliati`, `stili_outfit`, `note_layering`, `prezzo_100ml`, `longevita_min`, `longevita_max`, `scia`, `versatilita`, `qualita_prezzo`, `valutazione`, `immagine_url`, `colore_accento`.
- Sintassi dei campi composti: `accordi` = `Ambrato:90|Speziato:70`; `stagioni` = `primavera:60|estate:45|autunno:88|inverno:95`; `giorno_notte` = `45|90`; `occasioni`, `punti_consigliati`, `stili_outfit`, `note_layering` = valori separati da `|`.
- Riga di esempio completa in `scripts/esempi/import-esempio.csv`.

Il motore di importazione (`src/lib/importer.ts`) è lo stesso usato dalla CLI e dall'app.

---

## Parametri URL del catalogo

Lo stato dei filtri è serializzato nella query dell'hash, ad esempio:

```text
#/catalogo?fam=Floreale,Ambrata&stag=Estate&inc=Vaniglia&tb=Designer&ord=prezzo-asc
```

| Parametro | Significato |
| --- | --- |
| `q` | testo di ricerca |
| `fascia` | fasce di prezzo (`Lusso`, `Designer`, `Medio`, `Economico`) |
| `conc` | concentrazioni |
| `brand` | slug dei brand |
| `tb` | tipi di brand |
| `fam`, `sub` | famiglie e sottofamiglie |
| `inc`, `exc` | note da includere / escludere (slug minuscoli, es. `vaniglia`) |
| `stag` | stagioni e clima (`Primavera`, `Estate`, `Autunno`, `Inverno`, `Caldo intenso`, `Freddo rigido`) |
| `occ` | occasioni |
| `gen` | genere percepito |
| `long`, `scia` | fasce di longevità e scia |
| `pmin`, `pmax`, `emin`, `emax` | prezzo totale e €/ml (min/max) |
| `ada`, `aad` | anno da / anno a |
| `naso` | profumieri |
| `ord` | ordinamento |

I valori di lista sono separati da virgola. Nella collezione è supportato anche `?tab=tutti|preferiti|posseduti|wishlist|strumenti`.

### Rotte

| Hash | Pagina |
| --- | --- |
| `#/` → `#/catalogo` | Catalogo |
| `#/profumo/:id` | Scheda profumo |
| `#/routine` | Routine & Guida |
| `#/calcolatore` | Calcolatore Spruzzi |
| `#/quiz` | Quiz Olfattivo |
| `#/confronta` | Confronta |
| `#/collezione` | La Mia Collezione |
| qualsiasi altra | Pagina non trovata |

---

## Dati locali (localStorage)

| Chiave | Contenuto |
| --- | --- |
| `sillage.theme` | tema attivo (`"light"` / `"dark"`) |
| `sillage.lingua` | lingua attiva (`"it"`, `"en"`, `"fr"`, `"es"`, `"de"`, `"pt"`, `"ar"`, `"ja"`, `"zh"`) |
| `sillage.preferiti` | id dei profumi preferiti |
| `sillage.collezione` | mappa `id → "posseduto" \| "wishlist"` |
| `sillage.confronto` | id selezionati per il confronto (max 4) |
| `sillage.catalogo-custom` | profumi importati dall'utente |
| `sillage.checklist-autenticita` | voci spuntate nelle checklist delle schede |
| `sillage.ultima-ricerca-catalogo` | ultima query del catalogo |

Per un backup completo usare **Esporta dati personali** nella scheda Strumenti e import.

---

## Note su prezzi, prestazioni e contenuti

- I prezzi sono **stime editoriali indicative** per formato e canale: variano tra rivenditori, promozioni e stagionalità e non costituiscono un'offerta commerciale.
- La resa di una fragranza è personale e varia con pH, idratazione della pelle, clima, temperatura e dosaggio: metriche, longevità e scia sono stime editoriali indicative.
- Le foto dei flaconi sono immagini reali dei prodotti, usate a fini illustrativi ed editoriali (vedi "Immagini reali e rastrelliera"); se un'immagine manca o non carica, `BottleImage` mostra il fallback SVG disegnato.
- Nessun dato lascia il browser: non ci sono chiamate a servizi esterni oltre al caricamento dei font Google Fonts. Le immagini sono servite localmente da `public/profumi/`.

## Crediti

- Rastrelliera hero: adattamento di *Product Rail Gallery – Fashion Store Hero Section* di @dhxwhy, distribuito su 21st.dev con licenza MIT.
- Interruttore tema nell'header: adattamento di *Sky Toggle* di @ravikatiyar162 (21st.dev), stili portati in CSS semplice senza dipendenze aggiuntive.
- Sfondo animato: adattamento di *Flow Field Background* di @jahed (21st.dev), con lo stesso campo di flusso, la stessa repulsione del puntatore e le stesse scie; nel nostro adattamento la dissolvenza è trasparente invece che nera (così funziona su carta chiara e scura), i colori seguono il tema, la densità scala con l'area e rispetta `prefers-reduced-motion` e la scheda nascosta.
- Bottoni: adattamento di *Liquid Glass Button* di Ali Imam / @designali-in (21st.dev), materiale portato in CSS semplice sui bottoni del sito senza dipendenze aggiuntive (niente Radix Slot né class-variance-authority).
- Fotografie dei flaconi: packshot ufficiali dei rispettivi marchi, reperiti tramite Fragrantica e, per Roger & Gallet, tramite il CDN Mesoigner; riferimenti puntuali in `scripts/seed/immagini.json`.
- Font: Fraunces e Inter (Google Fonts, SIL Open Font License). Icone: lucide-react (ISC). Grafici: Recharts (MIT).
