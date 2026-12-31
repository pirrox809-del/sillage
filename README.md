<div align="center">

# Sillage

**Atlante del Profumo — enciclopedia editoriale e guida pratica alla routine olfattiva.**

[![Demo live](https://img.shields.io/badge/demo-sillage--kappa--three.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://sillage-kappa-three.vercel.app/)
[![GitHub Pages](https://img.shields.io/badge/github%20pages-pirrox809--del.github.io%2Fsillage-222222?style=for-the-badge&logo=githubpages&logoColor=white)](https://pirrox809-del.github.io/sillage/)

[![React 19](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite 7](https://img.shields.io/badge/Vite-7-646cff?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
![Fragranze](https://img.shields.io/badge/fragranze-374-c8a15a)
![Lingue](https://img.shields.io/badge/lingue-9-c8a15a)

</div>

![Sillage — Catalogo, tema chiaro](docs/screenshots/catalogo-hero.webp)

**Sillage** è un'enciclopedia del profumo lato client: **374 fragranze reali** di **73 maison** con schede olfattive complete, fotografie reali dei flaconi, prezzi indicativi per formato, guide pratiche, quiz e strumenti interattivi. Tutto funziona nel browser, senza account né backend, in **9 lingue** (italiano, inglese, francese, spagnolo, tedesco, portoghese, arabo, giapponese e cinese semplificato).

> **Provalo subito:** [sillage-kappa-three.vercel.app](https://sillage-kappa-three.vercel.app/) · [pirrox809-del.github.io/sillage](https://pirrox809-del.github.io/sillage/)

---

## Il catalogo in numeri

| 374 | 73 | 152 | 12 | 9 |
| :---: | :---: | :---: | :---: | :---: |
| **fragranze reali** | **maison** | **profumieri** | **famiglie olfattive** | **lingue** |

- **374 foto reali dei flaconi** (WebP 1280×1600, sfondo trasparente, una per profumo), collegate a ogni scheda.
- **Piramide olfattiva** (testa, cuore, fondo), **accordi ponderati**, longevità e scia stimate, stagionalità, occasione d'uso, giorno/notte.
- **Prezzi indicativi** per formato (sample, decant, retail, tester, formati famiglia) con costo al ml.
- **Classico, designer, nicchia, indie ed economico**: dagli anni '20 del Novecento alle uscite più recenti.

<div align="center">

<img src="docs/screenshots/flaconi.webp" alt="Selezione di 48 flaconi reali dal catalogo Sillage" width="880">

*Una selezione di 48 flaconi reali presenti nel catalogo.*

</div>

---

## Un giro del sito

### Catalogo

Hero con **rastrelliera interattiva dei flaconi** (fisica di oscillazione, trascinamento, carosello touch, autoplay), ricerca istantanea, filtri combinabili, ordinamenti e caricamento progressivo. Lo stato di ricerca e filtri vive nell'URL: ogni vista è condivisibile e ricaricabile.

<table>
<tr>
<td width="50%"><img src="docs/screenshots/catalogo-griglia.webp" alt="Griglia del catalogo con filtri laterali"></td>
<td width="50%"><img src="docs/screenshots/catalogo-griglia-dark.webp" alt="Griglia del catalogo in tema scuro"></td>
</tr>
<tr>
<td align="center"><sub>Griglia, filtri e chip per famiglia</sub></td>
<td align="center"><sub>Tema scuro</sub></td>
</tr>
</table>

### Scheda profumo

Foto del flacone in cornice 4:5 con alone del colore accento e zoom, piramide olfattiva, accordi ponderati, timeline dell'evoluzione, metriche di resa, stagionalità, guida d'uso con mappa corporea, stili outfit, note di layering e **3 alternative dal catalogo**.

<table>
<tr>
<td width="50%"><img src="docs/screenshots/scheda-profumo.webp" alt="Scheda profumo Khamrah Qahwa EDP"></td>
<td width="50%"><img src="docs/screenshots/scheda-profumo-dark.webp" alt="Scheda Baccarat Rouge 540 in tema scuro"></td>
</tr>
<tr>
<td align="center"><sub>Scheda con foto, prezzo al ml e metriche</sub></td>
<td align="center"><sub>Tema scuro</sub></td>
</tr>
</table>

<table>
<tr>
<td width="50%"><img src="docs/screenshots/scheda-piramide.webp" alt="Piramide olfattiva e accordi principali"></td>
<td width="50%"><img src="docs/screenshots/catalogo-hero-dark.webp" alt="Hero del catalogo in tema scuro"></td>
</tr>
<tr>
<td align="center"><sub>Piramide olfattiva, accordi ed evoluzione</sub></td>
<td align="center"><sub>Hero con rastrelliera, tema scuro</sub></td>
</tr>
</table>

### Strumenti e guida

<table>
<tr>
<td width="33%"><img src="docs/screenshots/routine.webp" alt="Routine & Guida"></td>
<td width="33%"><img src="docs/screenshots/calcolatore.webp" alt="Calcolatore di spruzzi"></td>
<td width="33%"><img src="docs/screenshots/quiz.webp" alt="Quiz olfattivo"></td>
</tr>
<tr>
<td align="center"><sub><b>Routine & Guida</b><br>8 capitoli, glossario e mappa corporea</sub></td>
<td align="center"><sub><b>Calcolatore di spruzzi</b><br>dose consigliata per profilo e pelle</sub></td>
<td align="center"><sub><b>Quiz olfattivo</b><br>6 domande, affinità in percentuale</sub></td>
</tr>
</table>

### Anche su mobile

<table>
<tr>
<td width="33%"><img src="docs/screenshots/mobile-catalogo.webp" alt="Catalogo mobile"></td>
<td width="33%"><img src="docs/screenshots/mobile-scheda.webp" alt="Scheda profumo mobile"></td>
<td width="34%"></td>
</tr>
<tr>
<td align="center"><sub>Catalogo</sub></td>
<td align="center"><sub>Scheda profumo</sub></td>
<td></td>
</tr>
</table>

---

## Funzionalità

### Catalogo (`#/catalogo`)
- Hero con rastrelliera interattiva di 9 flaconi curati (oscillazione, trascinamento, swipe, autoplay, navigazione da tastiera, dettaglio con link alla scheda).
- Ricerca istantanea su nome, brand, note, profumiere e descrizione.
- Filtri combinabili: fascia di prezzo, prezzo totale e €/ml, 8 concentrazioni, brand con ricerca, tipo brand, famiglia e sottofamiglia, note da includere/escludere, stagioni e clima, 7 occasioni, genere percepito, longevità, scia, intervallo anni e profumiere.
- 9 ordinamenti, chip dei filtri attivi, reset, caricamento progressivo e stato sincronizzato con l'URL.

### Scheda profumo (`#/profumo/:id`)
- Hero con foto reale del flacone, cornice 4:5, alone del colore accento, ombra, badge, didascalia e zoom; fallback automatico alla silhouette SVG se l'immagine manca.
- Preferiti, confronto, posseduto, wishlist; tabella formati/prezzi con €/ml, checklist di autenticità persistente.
- Piramide olfattiva, accordi ponderati, timeline 0–8+ ore, metriche di resa, radar stagionale, giorno/notte, occasioni.
- Guida d'uso interattiva: mappa corporea SVG cliccabile, selettore 3×3 di nebulizzate (contesto × clima), "dove NON metterlo", note tessuti.
- Stili outfit, note di layering e 3 alternative dello stesso catalogo.

### Guida e strumenti
- **Routine & Guida** (`#/routine`): 8 capitoli editoriali, indice con scrollspy, glossario in 11 voci, mappa corporea.
- **Calcolatore di spruzzi** (`#/calcolatore`): dose consigliata da concentrazione, clima, contesto e tipo di pelle, oppure dalla scheda di un profumo del catalogo.
- **Quiz olfattivo** (`#/quiz`): 6 domande per trovare i profumi più affini in percentuale.
- **Confronta** (`#/confronta`): da 2 a 4 profumi fianco a fianco con note comuni, radar stagionale e sintesi automatica.

### La Mia Collezione (`#/collezione`)
- Tab Preferiti, Posseduti, Wishlist e Strumenti, con copertura per famiglia, stagione, occasione e fascia di prezzo, valore stimato e budget.
- Importazione in-app di CSV/JSON con anteprima, validazione, esportazione dei dati e backup; tutto resta nel `localStorage` del browser.

### Esperienza
- **Tema chiaro/scuro** persistente con Sky Toggle, sfondo animato Flow Field su canvas (rispetta `prefers-reduced-motion`), bottoni Liquid Glass, transizioni curate.
- **9 lingue** con rilevamento RTL per l'arabo, formati numerici e valuta localizzati, traduzioni statiche incluse nel bundle (nessuna chiamata di rete a runtime).
- Accessibilità: contrasti WCAG AA, etichette `aria`, focus visibile, modali e filtri da tastiera, skip link.

---

## Stack

| Ambito | Tecnologia |
| --- | --- |
| Build | Vite 7 |
| UI | React 19 + TypeScript (strict, `noUnusedLocals`, `noUnusedParameters`) |
| Stile | Tailwind CSS 3.4, token colore via variabili CSS |
| Icone | lucide-react |
| Grafici | Recharts (chunk separato) |
| Routing | Hash router custom (`src/lib/router.ts`) |
| Dati | JSON statico generato da script Node, nessun backend |

---

## Avvio rapido

Requisiti: **Node.js 22.x** e npm.

```bash
npm install
npm run dev        # sviluppo su http://localhost:5173
npm run build      # type-check + build di produzione in dist/
npm run preview    # anteprima della build di produzione
```

Lo script `build` esegue `tsc --noEmit && vite build`: la build fallisce se il type-check non è pulito.

---

## Deploy

Il sito è statico (percorsi relativi `base: './'` e routing hash): `dist/` funziona su qualsiasi hosting statico.

| Piattaforma | URL | Come |
| --- | --- | --- |
| **Vercel** | [sillage-kappa-three.vercel.app](https://sillage-kappa-three.vercel.app/) | Framework **Vite**, build `npm run build`, output `dist`, Node 22.x |
| **GitHub Pages** | [pirrox809-del.github.io/sillage](https://pirrox809-del.github.io/sillage/) | Automatico a ogni push su `main` con `.github/workflows/deploy-pages.yml` |

---

## Struttura del progetto

```text
sillage/
├─ .github/workflows/deploy-pages.yml   # build + deploy su GitHub Pages
├─ docs/screenshots/                    # screenshot e immagini per il README
├─ public/
│  ├─ profumi/                          # 374 foto reali dei flaconi (WebP 1280×1600, trasparenti)
│  ├─ favicon.svg · apple-touch-icon.png · robots.txt
├─ scripts/
│  ├─ genera-dataset.mjs                # rigenera src/data/fragrances.json dai seed + manifest immagini
│  ├─ seed/parte-1..13.json             # dati sorgente editoriali (374 profumi)
│  ├─ seed/immagini.json                # manifest immagini reali (file, alt, fonte, sorgente)
│  ├─ import-fragrances.mjs             # CLI di importazione CSV/JSON
│  ├─ estrai-contenuti.ts               # estrae frasi canoniche e descrizioni per l'i18n
│  ├─ traduci-tutto.mjs                 # traduzione assistita build-time dei contenuti
│  ├─ verifica-i18n.mjs                 # copertura traduzioni per lingua
│  ├─ controlla-chiavi.mjs · controlla-frasi.mjs · prepara-traduzioni.mjs
│  └─ esempi/                           # import-esempio.csv / .json
├─ src/
│  ├─ main.tsx · App.tsx · index.css
│  ├─ components/                       # Header, Footer, FilterPanel, FragranceCard, BottleStage, BodyMap, charts, ui…
│  ├─ pages/                            # Catalogo, Dashboard, Routine, Calcolatore, Quiz, Confronta, Collezione
│  ├─ data/                             # fragrances.json, metadati.ts, routine.ts
│  ├─ i18n/                             # config, locales (it + 8 lingue), content (frasi, descrizioni, routine)
│  ├─ lib/                              # router, filters, fragrance, importer, utils
│  ├─ store/AppStore.tsx                # stato globale + persistenza localStorage
│  └─ types/fragrance.ts                # tipi del dominio
└─ index.html · vite.config.ts · tailwind.config.js · tsconfig.json · package.json
```

---

## Dati, immagini e script

### Dataset

`src/data/fragrances.json` è un array di 374 oggetti profumo generato da `npm run genera-dati` a partire dai seed editoriali (`scripts/seed/parte-*.json`) e dal manifest immagini (`scripts/seed/immagini.json`).

| Campo | Note |
| --- | --- |
| `id`, `nome`, `brand` | slug univoco, nome della fragranza, maison |
| `tipo_brand`, `fascia_prezzo` | `Nicchia \| Designer \| Storico \| Indie \| Economico` · `Lusso \| Designer \| Medio \| Economico` |
| `anno`, `profumiere`, `genere_percepito` | uscita, naso, `Unisex \| Maschile \| Femminile` |
| `concentrazione` | `Eau Fraîche \| EDC \| EDT \| EDP \| Parfum \| Extrait \| Olio \| Body Mist` |
| `famiglia_principale`, `sottofamiglia`, `descrizione_breve` | 12 famiglie olfattive |
| `immagine` | `{ url, alt, colore_accento }` → `./profumi/<id>.webp` |
| `piramide` | `{ testa[], cuore[], fondo[] }` |
| `accordi_principali` | `{ nome, peso }[]`, pesi 0–100 |
| `metriche` | longevità, scia, proiezione, versatilità, qualità/prezzo, valutazione |
| `stagioni`, `giorno_vs_notte`, `occasioni` | punteggi 0–100 e occasioni canoniche |
| `prezzi_formati` | `{ formato_ml, tipo, fascia_min, fascia_max, nota_canale }[]` |
| `guida_uso` | punti consigliati, spruzzi, zone da evitare, note tessuti |
| `abbinamenti` | stili outfit, note di layering, `alternative_id[]` (3 alternative) |
| `popolarita` | usata dall'ordinamento predefinito |

### Fotografie dei flaconi

- **374 packshot reali** in `public/profumi/`: WebP 1280×1600 con sfondo trasparente, ancorati in alto per la rastrelliera.
- Provenienza tracciata in `scripts/seed/immagini.json`: 373 foto dal CDN di Fragrantica, 1 dal CDN Mesoigner (Roger & Gallet), con `fonte`, `fonteUrl`, `scheda` e `idFragrantica`.
- `BottleImage` e `BottleStage` mostrano la foto reale ovunque, con fallback alla silhouette SVG procedurale se il file manca o non carica.

### Script

```bash
npm run genera-dati                     # rigenera fragrances.json dai seed, valida campi, enum e immagini
npm run importa -- --file <file.csv|json> [--out <file>] [--sovrascrivi]

npx esbuild scripts/estrai-contenuti.ts --bundle --platform=node --format=esm --outfile=%TEMP%/estrai.mjs
node %TEMP%/estrai.mjs                  # rigenera src/i18n/content/_sorgente.json
node scripts/traduci-tutto.mjs --lang=en --solo=frasi|desc
node scripts/verifica-i18n.mjs          # copertura: UI, frasi, descrizioni, routine
node scripts/controlla-chiavi.mjs       # chiavi t() usate ma mancanti
node scripts/controlla-frasi.mjs        # frasi tl() presenti in _sorgente.json
```

---

## Dettagli tecnici

<details>
<summary><b>Parametri URL del catalogo</b></summary>

Lo stato dei filtri è serializzato nella query dell'hash, ad esempio `#/catalogo?fam=Floreale,Ambrata&stag=Estate&inc=Vaniglia&ord=prezzo-asc`.

| Parametro | Significato |
| --- | --- |
| `q` | testo di ricerca |
| `fascia`, `conc`, `brand`, `tb` | fascia di prezzo, concentrazioni, brand, tipo brand |
| `fam`, `sub` | famiglie e sottofamiglie |
| `inc`, `exc` | note da includere / escludere |
| `stag`, `occ`, `gen` | stagioni/clima, occasioni, genere percepito |
| `long`, `scia` | fasce di longevità e scia |
| `pmin`, `pmax`, `emin`, `emax` | prezzo totale e €/ml (min/max) |
| `ada`, `aad`, `naso` | anno da/a, profumieri |
| `ord` | ordinamento |

I valori di lista sono separati da virgola. Nella collezione è supportato `?tab=tutti|preferiti|posseduti|wishlist|strumenti`.

</details>

<details>
<summary><b>Rotte e dati locali</b></summary>

| Hash | Pagina |
| --- | --- |
| `#/` → `#/catalogo` | Catalogo |
| `#/profumo/:id` | Scheda profumo |
| `#/routine` | Routine & Guida |
| `#/calcolatore` | Calcolatore di spruzzi |
| `#/quiz` | Quiz olfattivo |
| `#/confronta` | Confronta |
| `#/collezione` | La Mia Collezione |

| Chiave `localStorage` | Contenuto |
| --- | --- |
| `sillage.theme` | tema attivo (`"light"` / `"dark"`) |
| `sillage.lingua` | lingua attiva (`it`, `en`, `fr`, `es`, `de`, `pt`, `ar`, `ja`, `zh`) |
| `sillage.preferiti` | id dei profumi preferiti |
| `sillage.collezione` | mappa `id → "posseduto" \| "wishlist"` |
| `sillage.confronto` | id selezionati per il confronto (max 4) |
| `sillage.catalogo-custom` | profumi importati dall'utente |
| `sillage.checklist-autenticita` | voci spuntate nelle checklist |
| `sillage.ultima-ricerca-catalogo` | ultima query del catalogo |

</details>

<details>
<summary><b>Importazione CSV / JSON</b></summary>

- **JSON**: array di oggetti, `{ "profumi": [...] }` o output di "Esporta profumi importati". Obbligatori: `nome`, `brand`, `famiglia_principale`, `concentrazione` e almeno una nota nella piramide.
- **CSV**: prima riga di intestazioni, separatore `;`, elenchi separati da `|`. Modello scaricabile dall'app (30 colonne) e riga di esempio in `scripts/esempi/import-esempio.csv`.
- Sintassi dei campi composti: `accordi` = `Ambrato:90|Speziato:70`; `stagioni` = `primavera:60|estate:45|autunno:88|inverno:95`; `giorno_notte` = `45|90`.
- Gli `id` già presenti vengono saltati (o sostituiti con `--sovrascrivi` in CLI); dall'app gli id duplicati vengono rinominati automaticamente.

</details>

---

## Lingue e internazionalizzazione

- Interfaccia, schede, descrizioni, metadati e guida Routine sono tradotti in **9 lingue**: italiano (predefinito), inglese, francese, spagnolo, tedesco, portoghese, arabo (RTL), giapponese e cinese semplificato.
- `src/i18n/content/_sorgente.json` è l'elenco canonico di **1183 frasi** e **374 descrizioni**; i file `frasi.<lang>.ts` e `descrizioni.<lang>.ts` sono statici e versionati.
- `useI18n()` espone `t(chiave, vars)`, `tl(frase)`, `td(id, fallback)` e `routine`; `verifica-i18n.mjs` controlla la copertura completa per ogni lingua.

---

## Note

- I prezzi sono **stime editoriali indicative** per formato e canale: variano tra rivenditori, promozioni e stagionalità e non costituiscono un'offerta commerciale.
- Metriche, longevità e scia sono stime editoriali: la resa reale dipende da pH, idratazione, clima, temperatura e dosaggio.
- Le foto dei flaconi sono immagini reali dei prodotti, usate a fini illustrativi ed editoriali; marchi e packshot appartengono ai rispettivi proprietari.
- Nessun dato lascia il browser: nessun account, nessun server, nessuna chiamata a servizi esterni oltre ai font Google Fonts.

## Crediti

- Rastrelliera hero: adattamento di *Product Rail Gallery – Fashion Store Hero Section* di [@dhxwhy](https://21st.dev/@dhxwhy/components/product-rail-gallery) (21st.dev, MIT).
- Interruttore tema: adattamento di *Sky Toggle* di [@ravikatiyar162](https://21st.dev/@ravikatiyar162) (MIT).
- Sfondo animato: adattamento di *Flow Field Background* di [@jahed](https://21st.dev/@jahed) (MIT).
- Bottoni: adattamento di *Liquid Glass Button* di [@designali-in](https://21st.dev/@designali-in) (MIT), portato in CSS semplice.
- Fotografie dei flaconi: packshot ufficiali dei rispettivi marchi, reperiti tramite Fragrantica e, per Roger & Gallet, tramite il CDN Mesoigner; riferimenti puntuali in `scripts/seed/immagini.json`.
- Font: Fraunces e Inter (Google Fonts, SIL Open Font License). Icone: lucide-react (ISC). Grafici: Recharts (MIT).
