import type { Chiavi } from './it';

const dizionario: Partial<Record<Chiavi, string>> = {
  'app.saltaContenuto': 'コンテンツへスキップ',

  'brand.sottotitolo': '香りのアトラス',
  'nav.catalogo': 'カタログ',
  'nav.routine': 'ルーティン＆ガイド',
  'nav.calcolatore': 'スプレー回数計算機',
  'nav.quiz': '香り診断クイズ',
  'nav.confronta': '比較',
  'nav.collezione': 'マイコレクション',
  'nav.principale': 'メインナビゲーション',
  'nav.principaleMobile': 'モバイルのメインナビゲーション',
  'nav.elementi_one': '{n} 件',
  'nav.elementi_other': '{n} 件',

  'header.vaiCatalogo': 'Sillage — カタログへ',
  'header.apriMenu': 'ナビゲーションメニューを開く',
  'header.chiudiMenu': 'ナビゲーションメニューを閉じる',
  'tema.scuro': 'ダークテーマ',
  'tema.passaChiaro': 'ライトテーマに切り替える',
  'tema.passaScuro': 'ダークテーマに切り替える',

  'lingua.etichetta': '言語',
  'lingua.scegli': '言語を選択',
  'lingua.corrente': '現在の言語：{lingua}',
  'lingua.elenco': '利用可能な言語',

  'footer.descrizione':
    '香りの編集的事典とルーティンガイド：{fragranze} 種のフレグランス、{maison} のメゾン、専用ダッシュボードと、選ぶ・纏う・保管するためのインタラクティブなツールを備えています。',
  'footer.notaPrezziTitolo': '価格について。',
  'footer.esplora': '探索する',
  'footer.strumenti': 'ツール',
  'footer.linkQuiz': '香り診断クイズ',
  'footer.linkCollezione': 'マイコレクション',
  'footer.linkCalcolatore': 'スプレー回数計算機',
  'footer.linkConfronta': '2〜4 本の香水を比較',
  'footer.linkImporta': 'CSV / JSON をインポート',
  'footer.localStorage':
    'お気に入り、コレクション、比較、インポートしたデータはブラウザ内（localStorage）に保存されます。アカウントもサーバーも不要です。',
  'footer.creditoRail':
    'インタラクティブなラック：@dhxwhy 氏の Product Rail Gallery（21st.dev、MIT ライセンス）をアレンジ。',
  'footer.copyright': '© {anno} Sillage — 香水の世界を紹介する編集デモプロジェクト。',
  'footer.marchi': '記載されたブランド名は各権利者に帰属します。',

  'toast.chiudi': '通知を閉じる',
  'toast.preferitoAggiunto': 'お気に入りに追加しました',
  'toast.preferitoRimosso': 'お気に入りから削除しました',
  'toast.possedutoAggiunto': '所持リストに追加しました',
  'toast.possedutoRimosso': '所持リストから削除しました',
  'toast.wishlistAggiunta': 'ウィッシュリストに追加しました',
  'toast.wishlistRimossa': 'ウィッシュリストから削除しました',
  'toast.confrontoPieno':
    '比較できるのは最大 {max} 本までです。1 本削除してから追加してください。',

  'ui.longevita': '持続力 {v} / 5',
  'ui.longevitaBreve': '持続力 {v}/5',
  'ui.scia': '拡散力 {v} / 5',
  'ui.sciaBreve': '拡散力 {v}/5',
  'ui.chiudiPannello': 'パネルを閉じる',
  'ui.chiudiFinestra': 'ウィンドウを閉じる',

  'comune.unitaOra': 'h',
  'comune.unitaMinuto': '分',

  'consiglio.ufficio':
    '密閉された空間では推奨範囲の下限に留め、隣のデスクへ香りが広がらないよう配慮しましょう。',
  'consiglio.sera':
    '上限まで増やしても構いません。首筋と胸の中央に付けると、包み込むような香り立ちになります。',
  'consiglio.quotidiano':
    '日常使いの目安：5〜6 時間後にデカントで付け足すのみとし、異なるフレグランスは重ねないでください。',
  'consiglio.caldo':
    '暑い時期は揮発が早くなります。少量に留め、バッグにデカントを入れて軽く補うのがコツ。一度に増やしすぎないでください。',
  'consiglio.freddo':
    '寒い時期は肌が香りを留めにくくなります。しっかり保湿し、推奨範囲の上限を活かしましょう。首元だけに集中させないでください。',
  'consiglio.mite': '穏やかな気候なら、標準的な回数で香りのプロフィールを十分に楽しめます。',
  'consiglio.concentrazioneAlta': '高濃度の場合、各ポイントに 1 回のタッチで十分なことがほとんどです。',
  'consiglio.concentrazioneLeggera':
    '低濃度の場合、15〜20 cm 離して噴霧し、3〜4 時間後に付け直してください。',

  'filtri.chipRicerca': '検索：「{q}」',
  'filtri.chipPrefisso': '{prefisso}：{valore}',
  'filtri.chipContiene': '含む：{nota}',
  'filtri.chipEsclude': '除外：{nota}',
  'filtri.chipPrezzo': '価格：{da} – {a}',
  'filtri.chipEuroMl': '€/ml：{da} – {a}',
  'filtri.chipAnno': '年：{da} – {a}',
  'filtri.prefFamiglia': 'ファミリー',
  'filtri.prefSottofamiglia': 'サブファミリー',
  'filtri.prefFascia': '価格帯',
  'filtri.prefConcentrazione': '濃度',
  'filtri.prefBrand': 'ブランド',
  'filtri.prefTipoBrand': 'ブランド種別',
  'filtri.prefStagione': '季節',
  'filtri.prefOccasione': 'シーン',
  'filtri.prefProfilo': 'プロフィール',
  'filtri.prefLongevita': '持続力',
  'filtri.prefScia': '拡散力',
  'filtri.prefNaso': '調香師',

  'catalogo.titoloDocumento': 'カタログ — Sillage · 香りのアトラス',
  'catalogo.heroEyebrow': '香りのアトラス · 事典＆ルーティン',
  'catalogo.heroTitolo': '{enfasi}香水を見つけましょう。',
  'catalogo.heroTitoloEnfasi': 'あなたに似合う',
  'catalogo.heroLead':
    '実在するフレグランスを集めた編集カタログ。香りのプロフィール、容量別の参考価格、効きの指標、そして上手に纏うための実践ガイドを収録しています。下のラックでボトルを眺め、ファミリー・ノート・季節・シーン・予算で絞り込んでみてください。各ページにはピラミッド、香り立ち、組み合わせ、代替候補も掲載しています。',
  'catalogo.ctaQuiz': 'クイズで自分のプロフィールを見つける',
  'catalogo.ctaRoutine': 'ルーティンガイドを読む',

  'catalogo.statFragranze': '収録フレグランス',
  'catalogo.statBrand': 'メゾン＆ブランド',
  'catalogo.statFamiglie': '香りのファミリー',
  'catalogo.statGuida': '使い方ガイド付きページ',

  'catalogo.railRuolo': '香水ラック',
  'catalogo.railEyebrow': 'ボトルラック',
  'catalogo.railTitolo': 'ボトルを一本ずつ眺めてみましょう。',
  'catalogo.railDidascalia':
    'ボトルにカーソルを合わせると前面に移動します。レール沿いにドラッグするか、開いて詳細ページをご覧ください。',
  'catalogo.railScorrere': 'スクロールして',
  'catalogo.railInvio': 'Enter',
  'catalogo.railApriScheda': '詳細を開く',
  'catalogo.railTrascina': 'ボトルをドラッグして揺らす',
  'catalogo.railMobile':
    'スワイプまたはタップでボトルを前面に。もう一度タップすると詳細が開きます。',
  'catalogo.railFronte': '表面',
  'catalogo.railRetro': '背面',
  'catalogo.railChiudi': '閉じる',
  'catalogo.railMostra': '表示',
  'catalogo.railApriSchedaCompleta': '詳細ページを開く',
  'catalogo.railDal': '{anno} 年発売',
  'catalogo.railDaPrezzo': '{prezzo} から',
  'catalogo.railPrezzoNd': '価格未掲載',

  'catalogo.famiglieEyebrow': 'ファミリーから探す',
  'catalogo.famiglieTitolo': '香りのマクロカテゴリー',
  'catalogo.famiglieHint': 'ファミリーをタップして絞り込みを切り替え',
  'catalogo.famigliaConteggio_one': '{n} 本',
  'catalogo.famigliaConteggio_other': '{n} 本',

  'catalogo.sezioneCatalogo': 'フレグランス一覧',
  'catalogo.filtriCatalogo': 'カタログの絞り込み',
  'catalogo.cercaSrOnly': 'カタログ内を検索：名前、ブランド、ノート、ファミリー、調香師、シーン',
  'catalogo.cercaPlaceholder': '名前、ブランド、ノート、ファミリー、調香師、シーンで検索…',
  'catalogo.cancellaRicerca': '検索をクリア',
  'catalogo.risultati_one': '{n} 件のフレグランス',
  'catalogo.risultati_other': '{n} 件のフレグランス',
  'catalogo.risultatiSuTotale': '／全 {totale} 件',
  'catalogo.risultatiNelCatalogo': 'カタログ内',
  'catalogo.filtri': '絞り込み',
  'catalogo.ordinaPer': '並び替え',
  'catalogo.rimuoviFiltro': '「{filtro}」の絞り込みを解除',
  'catalogo.azzeraTutti': 'すべてリセット',

  'catalogo.vuotoTitolo': '該当するフレグランスがありません',
  'catalogo.vuotoTesto':
    '価格帯を広げる、除外ノートを減らす、あるいは絞り込み条件を緩めてみてください。組み合わせ次第で結果は大きく変わります。',
  'catalogo.vuotoCta': 'すべての絞り込みをリセット',

  'catalogo.mostrate_one': '全 {totale} 件中 {mostrate} 件を表示',
  'catalogo.mostrate_other': '全 {totale} 件中 {mostrate} 件を表示',
  'catalogo.caricaAltre': 'さらに読み込む',

  'catalogo.drawerDescrizione_one': '現在の条件で {n} 件',
  'catalogo.drawerDescrizione_other': '現在の条件で {n} 件',
  'catalogo.azzera': 'リセット',
  'catalogo.mostraRisultati_one': '{n} 件を表示',
  'catalogo.mostraRisultati_other': '{n} 件を表示',

  'card.aggiuntoConfronto': '比較に追加しました',
  'card.rimossoConfronto': '比較から削除しました',
  'card.importato': 'インポート',
  'card.rimuoviPreferiti': '{nome} をお気に入りから削除',
  'card.aggiungiPreferiti': '{nome} をお気に入りに追加',
  'card.rimuoviPreferitiBreve': 'お気に入りから削除',
  'card.aggiungiPreferitiBreve': 'お気に入りに追加',
  'card.rimuoviConfronto': '{nome} を比較から削除',
  'card.aggiungiConfronto': '{nome} を比較に追加',
  'card.rimuoviConfrontoBreve': '比較から削除',
  'card.aggiungiConfrontoBreve': '比較に追加',
  'card.affinita': '適合度 {valore}%',
  'card.daPrezzo': '{prezzo} から',
  'card.prezzoNd': '価格未掲載',
  'card.longevita': '持続力',
  'card.scia': '拡散力',
  'card.possiedo': '所持',
  'card.wishlist': 'ウィッシュリスト',

  'nonTrovata.titoloDocumento': 'ページが見つかりません — Sillage',
  'nonTrovata.titolo': 'ページが見つかりません',
  'nonTrovata.testo':
    'お探しのリンク先は Sillage 内のいずれのページにも該当しません。カタログへ戻るか、上部のメニューからアトラスをご覧ください。',
  'nonTrovata.vaiCatalogo': 'カタログへ',
  'nonTrovata.apriRoutine': 'ルーティンガイドを開く',

  'filtri.pannello.titolo': '絞り込み',
  'filtri.pannello.attivi_one': '{n} 件適用中',
  'filtri.pannello.attivi_other': '{n} 件適用中',
  'filtri.pannello.nessunFiltro': '適用中の条件はありません',
  'filtri.pannello.azzera': 'リセット',

  'filtri.sezione.famiglia': '香りのファミリー',
  'filtri.sezione.fascia': '価格帯',
  'filtri.sezione.prezzo': '最安価格',
  'filtri.sezione.costoMl': '1 ml あたりのコスト',
  'filtri.sezione.brand': 'ブランド',
  'filtri.sezione.note': '香りのノート',
  'filtri.sezione.stagioni': '季節と気候',
  'filtri.sezione.occasioni': 'シーン',
  'filtri.sezione.profilo': '印象のプロフィール',
  'filtri.sezione.longevita': '持続力',
  'filtri.sezione.scia': '拡散力 / サージュ',
  'filtri.sezione.anno': '発売年',
  'filtri.sezione.naso': '調香師（ノーズ）',
  'filtri.sezione.concentrazione': '濃度',

  'filtri.sottofamiglia': 'サブファミリー',
  'filtri.senzaSottofamiglie': '選択したファミリーに該当するサブファミリーはありません。',

  'filtri.nota.fasce':
    '編集上の価格帯は最大の Retail 容量（100 ml あたり）を基準に算出：ラグジュアリー ≥ 180 €、デザイナー 100〜179 €、ミドル 35〜99 €、エコノミー < 35 €。',

  'filtri.prezzo.min': '最安価格の下限',
  'filtri.prezzo.max': '最安価格の上限',
  'filtri.nota.prezzo': '最小の Retail 容量の参考価格です。',

  'filtri.unitaEuroMl': '€/ml',
  'filtri.euroMl.min': '1 ml あたりの最小コスト',
  'filtri.euroMl.max': '1 ml あたりの最大コスト',
  'filtri.nota.costoMl': '基準となるフルサイズ（最大の Retail 容量）で算出しています。',

  'filtri.tipoBrand': 'ブランド種別',
  'filtri.cercaBrand': 'ブランドを検索',
  'filtri.cercaBrandPlaceholder': 'ブランド名で検索…',
  'filtri.filtraPerIniziale': '頭文字でブランドを絞り込む',
  'filtri.tutte': 'すべて',
  'filtri.senzaBrand': '一致するブランドがありません。',

  'filtri.note.modalita': 'ノートの絞り込み方式',
  'filtri.note.contiene': '含む（{conteggio}）',
  'filtri.note.esclude': '除外（{conteggio}）',
  'filtri.nota.noteIncluse': '選択したすべてのノートを含む香水のみ表示します。',
  'filtri.nota.noteEscluse': '選択したノートを一切含まない香水のみ表示します。',
  'filtri.note.rimuoviRichiesta': '指定ノート {nota} を解除',
  'filtri.note.rimuoviEsclusa': '除外ノート {nota} を解除',
  'filtri.cercaNota': '香りのノートを検索',
  'filtri.cercaNotaPlaceholder': 'ノートを検索（例：バニラ、ベルガモット…）',
  'filtri.senzaNote': '該当するノートがありません。',
  'filtri.nota.presente_one': '{label} · {n} 本に含有',
  'filtri.nota.presente_other': '{label} · {n} 本に含有',

  'filtri.nota.stagioni':
    '季節：適性スコア ≥ 60/100。「酷暑」「厳寒」はそれぞれ夏向け・冬向けの香水を選びます。',

  'filtri.nota.profiloTitolo': '纏い方の自由。',
  'filtri.nota.profiloTesto':
    'ここでのジェンダーは編集上の印象にすぎず、どのフレグランスも誰でもお楽しみいただけます。固定のルールではなく、探す際の道しるべとしてご利用ください。',

  'filtri.nota.longevita': '低い < 3/5 · 中 3〜3.9 · 高い 4〜4.4 · 長時間 ≥ 4.5/5。',

  'filtri.anno.min': '最小発売年',
  'filtri.anno.max': '最大発売年',

  'filtri.cercaNaso': '調香師を検索',
  'filtri.cercaNasoPlaceholder': '調香師名で検索…',
  'filtri.senzaProfumieri': '該当する調香師がいません。',

  'routine.titoloPagina': 'ルーティン＆ガイド — Sillage',
  'routine.occhielloCapitolo': '第 {n} 章 · {argomento}',
  'routine.errore': 'エラー {n}',
  'routine.indiceGuida': 'ガイド目次',
  'routine.elencoPunti': '塗布ポイント一覧',
  'routine.approfondisci': '詳しく見る',
  'routine.captionSpruzzi': '{titolo} におけるシーンと気候別の推奨スプレー回数',
  'routine.captionMatrice': '昼・夜およびシーン別の塗布アドバイス',
  'routine.captionConcentrazioni': '濃度の比較：オイル量、持続力、拡散力、特徴',

  'grafici.nessunAccordo': 'このフレグランスに記載されたアコードはありません。',
  'grafici.accordoAria': '{nome}：強度 {peso} / 100',
  'grafici.radarStagioniAria': '0〜100 の季節適性レーダー',
  'grafici.adattabilita': '適性',
  'grafici.giorno': '昼',
  'grafici.notte': '夜',
  'grafici.equilibrato': 'バランス型',
  'grafici.prevalente': '優位',
  'grafici.dopo': '{quando} 後',
  'grafici.faseTesta': 'トップ',
  'grafici.faseCuore': 'ミドル',
  'grafici.faseFondo': 'ベース',
  'grafici.timelineAria': '香りの移ろい：最初の {ore} 時間におけるトップ・ミドル・ベースノート',
  'grafici.legendaTesta': 'トップ · 最初の 15〜30 分',
  'grafici.legendaCuore': 'ミドル · 30 分〜3 時間',
  'grafici.legendaFondo': 'ベース · 3 時間以降',
  'grafici.longevitaStimata': '推定持続時間：{min}〜{max} 時間',
  'grafici.compareRadarAria': '0〜100 の季節適性比較レーダー',
  'grafici.altFlacone': '{brand} の {nome} のボトル',
  'grafici.altFlaconeStilizzato': '{brand} の {nome} のイラストボトル',

  'dashboard.titoloPagina': '{nome} — {brand} | Sillage',
  'dashboard.titoloNonTrovato': '香水が見つかりません | Sillage',
  'dashboard.nonTrovata.titolo': 'フレグランスが見つかりません',
  'dashboard.nonTrovata.testo':
    'お探しのページは存在しないか、ローカルカタログから削除されました。カタログへ戻って収録フレグランスをご覧ください。',
  'dashboard.nonTrovata.azione': 'カタログへ戻る',

  'dashboard.breadcrumb.aria': 'パンくずリスト',
  'dashboard.ritorno.risultati': '検索結果へ戻る',
  'dashboard.ritorno.catalogo': 'カタログへ戻る',
  'dashboard.vaiConfronto': '比較へ',

  'dashboard.importato': 'インポート',
  'dashboard.zoom.riduciAria': 'ボトル画像を縮小',
  'dashboard.zoom.ingrandisciAria': 'ボトル画像を拡大',
  'dashboard.zoom.riduci': '縮小',
  'dashboard.zoom.ingrandisci': '拡大',
  'dashboard.immagine.illustrativa': 'ボトルのイメージ画像',
  'dashboard.immagine.procedurale': 'ボトルのプロシージャルイラスト',

  'dashboard.azioni.neiPreferiti': 'お気に入り済み',
  'dashboard.azioni.aggiungiPreferiti': 'お気に入りに追加',
  'dashboard.azioni.nelConfronto': '比較に追加済み',
  'dashboard.azioni.confronta': '比較する',
  'dashboard.azioni.posseduto': '所持済み',
  'dashboard.azioni.loPossiedo': '所持している',
  'dashboard.azioni.inWishlist': 'ウィッシュリスト済み',
  'dashboard.azioni.wishlist': 'ウィッシュリスト',
  'dashboard.azioni.rimuoviConfronto': '比較から削除',
  'dashboard.azioni.aggiungiConfronto': '比較に追加',

  'dashboard.toast.confrontoAggiunto': '比較に追加しました',
  'dashboard.toast.confrontoRimosso': '比較から削除しました',

  'dashboard.sintesi.prezzoPartenza': '最安価格',
  'dashboard.sintesi.prezzoPartenzaNota': '最小 Retail 容量',
  'dashboard.sintesi.costoMl': '1 ml あたりのコスト',
  'dashboard.sintesi.costoMlNota': '基準フルサイズ換算',
  'dashboard.sintesi.resaStimata': '推定効き・持続',
  'dashboard.sintesi.scia': '拡散力 {scia}',
  'dashboard.unita.perMl': '/ml',
  'dashboard.unita.su5': '/5',

  'dashboard.meta.profumiere': '調香師',
  'dashboard.meta.anno': '発売年',
  'dashboard.meta.concentrazione': '濃度',
  'dashboard.meta.famiglia': 'ファミリー',
  'dashboard.meta.profilo': '印象のプロフィール',
  'dashboard.meta.tipoBrand': 'ブランド種別',
  'dashboard.disclaimerPrezziTitolo': '価格および効きは目安です。',

  'dashboard.prezzi.eyebrow': '参考価格',
  'dashboard.prezzi.titolo': '容量・価格・入手経路',
  'dashboard.prezzi.sottotitolo':
    '容量ごとの目安：試すならサンプルやデカント、日常使いなら Retail 容量、お得に揃えるなら明記されたテスター。平均価格と 1 ml あたりのコストは自動計算されます。',
  'dashboard.prezzi.caption': '{brand} の {nome} の容量別参考価格',
  'dashboard.prezzi.colFormato': '容量',
  'dashboard.prezzi.colTipo': '種別',
  'dashboard.prezzi.colPrezzo': '参考価格',
  'dashboard.prezzi.colPerMl': '平均 €/ml',
  'dashboard.prezzi.colCanale': '主な入手経路',
  'dashboard.prezzi.migliorPerMl': '最良 €/ml',
  'dashboard.prezzi.medio': '平均 {prezzo}',
  'dashboard.prezzi.notaTitolo': '価格について。',
  'dashboard.prezzi.notaExtra':
    'テスターは外箱なしまたは開封済みの箱入りです。必ずボトルが未開封で完全な状態か確認してください。サンプルとデカントは購入前に肌で試すのに最適です。',

  'dashboard.checklist.eyebrow': '購入前に',
  'dashboard.checklist.titolo': '正規品チェックリスト',
  'dashboard.checklist.verificati': '{fatti}/{totale} 件確認済み',
  'dashboard.checklist.notaSalvataggio':
    'このチェックリストは個人用で、本ページの状態のみブラウザ内に保存されます。',
  'dashboard.checklist.voce0': '公式ブティック、正規販売店、または専門零售商から購入する。',
  'dashboard.checklist.voce1':
    '目安価格より大幅に安い場合は要注意。サンプル、明記されたテスター、あるいは偽物の可能性があります。',
  'dashboard.checklist.voce2': '外箱、シュリンク、製造ロット、ボトルのシールを確認する。',
  'dashboard.checklist.voce3':
    'キャップ、スプレーノズル、首元の液漏れや付着物がないか確認する。',
  'dashboard.checklist.voce4':
    'テスターやデカントは、仕入れ元を明示する信頼できる販売店のみを利用する。',
  'dashboard.checklist.voce5':
    '最初の使用までレシートと外箱を保管し、最初の一滴は紙に吹きかけて香りを確かめる。',

  'dashboard.profilo.eyebrow': '香りのプロフィール',
  'dashboard.profilo.titolo': 'ピラミッド、アコード、移ろい',
  'dashboard.profilo.sottotitolo':
    '最も揮発しやすいノートから長く残るベースまで、この香りがどのように生まれ、広がり、肌に留まるかをたどります。',
  'dashboard.profilo.piramideTitolo': '香りのピラミッド',
  'dashboard.piramide.testa.label': 'トップノート',
  'dashboard.piramide.testa.tempo': '最初の 15〜30 分',
  'dashboard.piramide.testa.descrizione': '最も揮発性が高く、香りの幕開けを飾ってやがて消えます。',
  'dashboard.piramide.cuore.label': 'ミドルノート',
  'dashboard.piramide.cuore.tempo': '30 分〜3 時間',
  'dashboard.piramide.cuore.descrizione': '肌の温もりで開く、フレグランスの核となる個性です。',
  'dashboard.piramide.fondo.label': 'ベースノート',
  'dashboard.piramide.fondo.tempo': '3 時間以降',
  'dashboard.piramide.fondo.descrizione': '最も持続性が高く、香り立ちを支えて肌に残ります。',
  'dashboard.profilo.noteNonDichiarate': '非公開ノート',
  'dashboard.profilo.accordiTitolo': '主なアコード',
  'dashboard.profilo.accordiDescrizione':
    '全体の印象における各アコードの割合（0〜100 の尺度）。',
  'dashboard.profilo.timelineTitolo': '時間による変化',
  'dashboard.profilo.timelineDescrizione':
    '噴霧から推定持続時間の終わりまで（{min}〜{max} 時間）、トップ・ミドル・ベースの相対的な強さ。',
  'dashboard.profilo.stimaEditoriale': '編集上の推定',
  'dashboard.profilo.metricheTitolo': '効きの指標',
  'dashboard.metriche.longevita': '持続力',
  'dashboard.metriche.ore': '{min}〜{max} 時間',
  'dashboard.metriche.scia': '拡散力 / サージュ',
  'dashboard.metriche.proiezione': 'プロジェクション',
  'dashboard.metriche.versatilita': '汎用性',
  'dashboard.metriche.qualitaPrezzo': 'コストパフォーマンス',
  'dashboard.metriche.valutazioneMedia': '平均評価',
  'dashboard.metriche.su5': '／5',
  'dashboard.profilo.stagionalitaTitolo': '季節適性',
  'dashboard.profilo.stagionalitaDescrizione': '各季節への適性（0〜100）。',
  'dashboard.profilo.stagioniMigliori': '似合う季節：',
  'dashboard.profilo.stagionePiuAdatta': '{stagione}（最も適する）',
  'dashboard.profilo.giornoNotteTitolo': '昼か夜か',
  'dashboard.profilo.giornoNotteDescrizione': '日中および夜のシーンにおける推定適性。',
  'dashboard.profilo.occasioniTitolo': '適したシーン',
  'dashboard.profilo.occasioniDescrizione': 'このフレグランスが最も映える場面。',
  'dashboard.profilo.intensitaScia': '拡散力の強さ',
  'dashboard.sciaDescrizione.intensa':
    '強い香り立ち：オフィスや狭い空間では推奨範囲の下限に留めましょう。',
  'dashboard.sciaDescrizione.marcata':
    'はっきり感じられる香り立ち：屋内では控えめに、屋外ではゆったりと楽しんでください。',
  'dashboard.sciaDescrizione.moderata':
    '程よい香り立ち：共有空間を含め、ほとんどの場面に馴染みます。',
  'dashboard.sciaDescrizione.intima':
    '肌に寄り添う香り立ち：近くの人にのみ届きます。存在感が欲しいときは付け足してください。',

  'dashboard.uso.eyebrow': '使い方ガイド',
  'dashboard.uso.titolo': '纏い方',
  'dashboard.uso.sottotitolo':
    'シーンと気候を組み合わせて、最適なスプレー回数と塗布ポイントをご提案します。図のポイントをタップすると詳しくご覧いただけます。',
  'dashboard.uso.mappaTitolo': '塗布ポイント図',
  'dashboard.uso.mappaDescrizione': '{nome} の推奨塗布ポイント：{punti}',
  'dashboard.uso.consigliatoOra': '今回のおすすめ',
  'dashboard.uso.facoltativo': '任意',
  'dashboard.uso.quanteNebulizzate': '何回噴霧する？',
  'dashboard.uso.selettoreIntro':
    'シーン（行）と気候（列）を選んでください。各セルの数字が推奨回数です',
  'dashboard.uso.selettoreIntroFine': '。',
  'dashboard.uso.selettoreAria': 'シーンと気候別のスプレー回数セレクター',
  'dashboard.uso.cellaAria': '{contesto}、気候 {clima}：{valore} 回',
  'dashboard.uso.valoriNota':
    '標準的な肌と穏やかな季節を想定した目安です。実際の効きは pH、保湿状態、気候、温度によって変わります。',
  'dashboard.uso.laTuaDose': 'あなたの目安',
  'dashboard.uso.spruzzi_one': '回',
  'dashboard.uso.spruzzi_other': '回',
  'dashboard.uso.contestoClima': '{contesto} · 気候 {clima}',
  'dashboard.uso.doveApplicarlo': '塗る場所',
  'dashboard.uso.doveNonMetterlo': '塗らない場所',
  'dashboard.uso.tessutiTitolo': '衣類・生地・髪',
  'dashboard.uso.distanzaTitolo': '正しい距離：',
  'dashboard.uso.distanzaTesto':
    '肌から 15〜20 cm、衣類から 20〜25 cm 離して噴霧し、着用前に数秒乾かしてください。',
  'dashboard.uso.capelliTitolo': '髪：',
  'dashboard.uso.capelliTesto':
    '軽い処方ならブラシや遠目からの噴霧がおすすめ。根元や敏感な頭皮は避け、目元・顔には決して噴霧しないでください。',

  'dashboard.abbinamenti.eyebrow': '組み合わせ',
  'dashboard.abbinamenti.titolo': 'スタイル、レイヤリング、代替候補',
  'dashboard.abbinamenti.sottotitolo':
    '統一感のある装いの作り方、香りを潰さずに重ねるコツ、カタログで探せる代替ルートをご紹介します。',
  'dashboard.abbinamenti.stiliTitolo': 'スタイルと装い',
  'dashboard.abbinamenti.stiliDescrizione':
    'このフレグランスが自然に馴染むワードローブとムード。',
  'dashboard.abbinamenti.layeringTitolo': 'レイヤリングのノート',
  'dashboard.abbinamenti.layeringDescrizione':
    '軽いものから濃いものへ、相性のよい組み合わせ。',
  'dashboard.abbinamenti.regolaOroTitolo': '黄金律：',
  'dashboard.abbinamenti.regolaOroTesto':
    'まず軽く甘い香りを、次に濃い香りを塗ります。塗る場所は分け、重いグルマン同士やレザー同士は避け、肌の前に必ず紙で試してください。',
  'dashboard.abbinamenti.alternativeTitolo': 'カタログの代替候補',
  'dashboard.abbinamenti.alternativeIntro':
    '{nome} への三つの別ルート：より手に取りやすい一本、より濃厚または上位レンジの一本、そして季節違いの一本。',
  'dashboard.abbinamenti.alternativa': '代替候補',
  'dashboard.abbinamenti.nessunaAlternativa':
    'このフレグランスに紐づく代替候補はありません。',
  'dashboard.abbinamenti.ctaTesto':
    '別のフレグランスとの比較を見てみませんか？ 比較に追加してください（最大 4 本）。',
  'dashboard.abbinamenti.apriConfronto': '比較を開く',

  'quiz.documentTitle': '香り診断クイズ — Sillage',
  'quiz.hero.eyebrow': '香り診断クイズ',
  'quiz.hero.titoloPrima': '6つの質問で見つける、あなたの',
  'quiz.hero.titoloEvidenza': '香りのプロフィール',
  'quiz.hero.titoloDopo': '。',
  'quiz.hero.lead':
    '予算、季節、シーン、強さ、好きなノートから、カタログ全フレグランスとの適合度を算出し、あなたの纏い方に最も近い一本をご紹介します。所要時間は約 1 分。',
  'quiz.hero.chipPassi': '全 6 ステップ',
  'quiz.hero.chipAffinita': '適合度 % 付きの結果',
  'quiz.hero.chipRegistrazione': '登録不要',

  'quiz.areaAria': 'インタラクティブな香り診断クイズ',
  'quiz.progresso.passo': 'ステップ {corrente} / {totale}',

  'quiz.passi.budget': '予算',
  'quiz.passi.stagioni': '季節と気候',
  'quiz.passi.contesti': 'シーン',
  'quiz.passi.intensita': '強さ',
  'quiz.passi.noteAmate': '好きなノート',
  'quiz.passi.noteEvitate': '苦手なノート',

  'quiz.budget.titolo': '予算はどのくらいですか？',
  'quiz.budget.lead':
    '価格帯は最大の Retail 容量（100 ml あたり）の参考価格を基準にしています。上限を選ぶか、すべての価格帯から探すこともできます。',
  'quiz.budget.nessunLimite': '上限なし',
  'quiz.budget.nessunLimiteHint':
    'お手頃なものからニッチまで、すべての価格帯を表示します。',

  'quiz.stagioni.titolo': 'どんなときに纏いますか？',
  'quiz.stagioni.lead':
    '季節や気候条件を一つ以上選んでください。こだわりがなければスキップしても構いません。',

  'quiz.contesti.titolo': 'どこで使うことが多いですか？',
  'quiz.contesti.lead':
    'シーンを一つ以上選ぶと、よく訪れる場面で活きるフレグランスを優先して採点します。',
  'quiz.contesti.suggerimento':
    'ヒント：複数のシーンを選ぶなら、汎用性の高い一本が理想です（例：日常 ＋ オフィス／学校）。',

  'quiz.intensita.titolo': 'どれくらいの存在感を残したいですか？',
  'quiz.intensita.lead':
    '肌にそっと残る余韻から、あなたより先に部屋へ入っていく香り立ちまで。',
  'quiz.intensita.leggero.label': '軽やかで控えめ',
  'quiz.intensita.leggero.hint':
    '肌寄りまたは程よい拡散力。共有空間や夏に最適です。',
  'quiz.intensita.equilibrato.label': 'バランス型',
  'quiz.intensita.equilibrato.hint':
    '主張しすぎず、確かに存在感がある。毎日のちょうどよさ。',
  'quiz.intensita.deciso.label': 'はっきりとした',
  'quiz.intensita.deciso.hint':
    '鮮やかな香り立ちと確かな存在感。とりわけ夜に映えます。',
  'quiz.intensita.intenso.label': '濃厚で包み込む',
  'quiz.intensita.intenso.hint':
    '強い香り立ちと長い持続。記憶に残る一本を求める方へ。',

  'quiz.noteAmate.titolo': '好きなノートは何ですか？',
  'quiz.noteAmate.lead':
    '肌で感じたいノートのグループを選んでください。それらを含むフレグランスは評価が高くなります。',

  'quiz.noteEvitate.titolo': 'どうしても避けたい香りはありますか？',
  'quiz.noteEvitate.lead':
    'これらのノートを含むフレグランスは、可能な限り結果から除外します。好きなノートはすでに一覧から外してあります。',
  'quiz.noteEvitate.tutteSelezionate':
    '好きなノートからすべてのグループを選んだため、このステップはスキップできます。',

  'quiz.gruppi.esempio': '例：{esempio}',

  'quiz.nav.indietro': '戻る',
  'quiz.nav.salta': 'このステップをスキップ',
  'quiz.nav.avanti': '次へ',
  'quiz.nav.scopri': '結果を見る',

  'quiz.riepilogo.eyebrow': 'あなたの香りのプロフィール',
  'quiz.riepilogo.conteggio_one':
    '{n} 本のフレグランスがあなたの香りの好みに近いです',
  'quiz.riepilogo.conteggio_other':
    '{n} 本のフレグランスがあなたの香りの好みに近いです',
  'quiz.riepilogo.nessunaCorrispondenza': '該当するフレグランスがありません',
  'quiz.riepilogo.descrizione':
    '適合度は予算、季節、シーン、強さ、好きなノートを総合して算出し、避けたいノートを含む香水は外しています。これはあくまで目安であり、決定的な判定ではありません。必ず肌で試してみてください。',
  'quiz.riepilogo.modifica': '回答を修正する',
  'quiz.riepilogo.rifai': 'クイズをやり直す',
  'quiz.riepilogo.intensita': '求める強さ',
  'quiz.riepilogo.noteAmate': '好きなノート',
  'quiz.riepilogo.noteEvitate': '苦手なノート',
  'quiz.riepilogo.budgetIllimitato': '予算上限なし',
  'quiz.riepilogo.nessunaPreferenza': '特に指定なし',
  'quiz.riepilogo.nessuna': 'なし',

  'quiz.vuoto.titolo': '条件に合うフレグランスがありません',
  'quiz.vuoto.testo':
    '予算を広げるか、避けたいノートを減らしてみてください。カタログにはさまざまな表情の香りがあります。',

  'quiz.risultati.eyebrow': '結果',
  'quiz.risultati.titolo': 'あなたに最も近いフレグランス',
  'quiz.risultati.sottotitolo':
    '適合度の高い順に並べています。割合は回答への合致度を示すもので、香水の品質を表すものではありません。',
  'quiz.risultati.noteAmateTrovate': '見つかった好きなノート：',
  'quiz.risultati.mostraAltre_one': 'さらに {n} 本表示',
  'quiz.risultati.mostraAltre_other': 'さらに {n} 本表示',

  'quiz.nota.titolo': 'ご案内。',
  'quiz.nota.testo':
    '適合度は編集上の参考データに基づく推定です。効きや香りの印象は肌の pH、保湿状態、気候、温度によって変わります。大切なご購入の前に、必ず肌で試してください。気になる香水が見つかったら、詳細ページから比較やコレクションへ追加できます。',

  'calc.titoloDocumento': 'スプレー回数計算機 — Sillage',
  'calc.eyebrow': '実践ツール',
  'calc.titoloPrima': 'ちょうどいい',
  'calc.titoloEnfasi': 'スプレー回数',
  'calc.titoloDopo': 'を計算',
  'calc.introduzione':
    '本当に何回必要でしょうか？ 濃度、肌質、気候、シーンを組み合わせて算出します。濃度だけから概算することも、カタログから香水を選んで専用ページの情報を使うこともできます。結果には推奨回数、各ポイントへの割り振り、実践的なアドバイスが含まれます。',
  'calc.aria.interattivo': 'インタラクティブな計算機',

  'calc.parametri': '条件',
  'calc.azzera': 'リセット',

  'calc.profumo.etichetta': '1 · カタログの香水（任意）',
  'calc.profumo.nessuno': 'なし — 濃度から推定',
  'calc.profumo.opzione': '{brand} — {nome}（{concentrazione}）',
  'calc.profumo.usoPrima': '次のページの情報を使用：',
  'calc.profumo.usoDopo': '（{concentrazione}）。',
  'calc.profumo.scheda': '詳細ページ',
  'calc.profumo.senzaNota':
    '香水を選ばない場合は濃度ごとの標準回数を使用します。選ぶと、その香りの拡散力と推奨ポイントに沿って回数を調整します。',

  'calc.concentrazione.legenda': '2 · 濃度',
  'calc.concentrazione.info':
    '{nome}：オイル {oli} · 標準的な持続 {durata} · 拡散力 {scia}。',

  'calc.pelle.legenda': '3 · 肌質',
  'calc.pelle.secca': '乾燥肌',
  'calc.pelle.seccaHint': '留まりにくい：保湿＋1 回',
  'calc.pelle.normale': '普通肌',
  'calc.pelle.normaleHint': '範囲の標準回数',
  'calc.pelle.grassa': '混合肌／脂性肌',
  'calc.pelle.grassaHint': '皮脂で固定されるが温もりが出る：−1 回',

  'calc.clima.legenda': '4 · 気候',
  'calc.clima.caldo': '暑い',
  'calc.clima.caldoHint': '夏、蒸し暑い室内、> 26 °C',
  'calc.clima.mite': '穏やか',
  'calc.clima.miteHint': '春・秋、15〜25 °C',
  'calc.clima.freddo': '寒い',
  'calc.clima.freddoHint': '冬、< 12 °C',
  'calc.temp.caldo': '> 26 °C',
  'calc.temp.mite': '15〜25 °C',
  'calc.temp.freddo': '< 12 °C',

  'calc.contesto.legenda': '5 · シーン',
  'calc.contesto.ufficio': '屋内 · スタディ／ワーク',
  'calc.contesto.ufficioHint': '控えめな香り立ちで、周囲への配慮を',
  'calc.contesto.quotidiano': '日常 · プライベート',
  'calc.contesto.quotidianoHint': '一日を通して程よい回数',
  'calc.contesto.sera': '夜 · 屋外',
  'calc.contesto.seraHint': '少し思い切って、首筋や胸元へ',

  'calc.risultato.doseConsigliata': '推奨回数',
  'calc.risultato.spruzzo_one': '回',
  'calc.risultato.spruzzo_other': '回',
  'calc.risultato.sintesi': '{spruzzi} · {contesto} · 気候 {clima}',
  'calc.risultato.pelle': '肌質：{pelle}',
  'calc.risultato.scheda': '{nome} の詳細ページ',
  'calc.risultato.schedaConcentrazione': '濃度プロフィール',
  'calc.bodymap.titolo': '塗る場所',
  'calc.bodymap.descrizione': '推奨ポイント：{punti}',

  'calc.distribuzione.titolo': '推奨の割り振り',
  'calc.distribuzione.ripartizioneSingola_one':
    '{n} 回を推奨ポイントへどう分けるか。',
  'calc.distribuzione.ripartizioneSingola_other':
    '{n} 回を推奨ポイントへどう分けるか。',
  'calc.distribuzione.ripartizioneIntervallo_one':
    '{min}〜{max} 回を推奨ポイントへどう分けるか。',
  'calc.distribuzione.ripartizioneIntervallo_other':
    '{min}〜{max} 回を推奨ポイントへどう分けるか。',
  'calc.distribuzione.facoltativo_one': '{n} 回 任意',
  'calc.distribuzione.facoltativo_other': '{n} 回 任意',
  'calc.spruzziConNumero_one': '{n} 回',
  'calc.spruzziConNumero_other': '{n} 回',
  'calc.spruzziIntervallo_one': '{min}〜{max} 回',
  'calc.spruzziIntervallo_other': '{min}〜{max} 回',

  'calc.consigli.titolo': 'あなたの条件に合わせたアドバイス',

  'calc.matrice.eyebrow': 'クイックマトリクス · {concentrazione}',
  'calc.matrice.titolo': 'シーン × 気候',
  'calc.matrice.sottotitolo':
    '普通肌を想定した目安（回数）です。セルをタップすると計算に反映されます。',
  'calc.matrice.caption':
    'シーンと気候別のスプレー回数、濃度 {concentrazione}、普通肌',
  'calc.matrice.colContesto': 'シーン',
  'calc.matrice.ariaCella': '{contesto}、気候 {clima}：{dose}',
  'calc.matrice.nota':
    'このマトリクスは濃度と普通肌の標準式によるものです。香水や乾燥肌・脂性肌を選んだ場合、上部のメイン結果はすでに個別調整されています。',

  'calc.metodo.eyebrow': '算出方法',
  'calc.metodo.titolo': '計算の仕組み',
  'calc.metodo.sottotitolo':
    '四つの要素が標準回数を上下させます。濃度を基準にそれらを加算し、適切なポイントへ割り振ります。',
  'calc.metodo.concentrazione.titolo': '濃度',
  'calc.metodo.concentrazione.testo':
    'Extrait やオイルなら 1 タッチ、軽いオードゥやボディミストなら 5〜6 回まで。オイル量が多いほど持続するため、必要な回数は少なくなります。',
  'calc.metodo.clima.titolo': '気候',
  'calc.metodo.clima.testo':
    '暑さは揮発を促し拡散を強めるため −1 回。寒さは広がりを鈍らせるため +1 回とし、衣服で覆われる場所を選びます。',
  'calc.metodo.contesto.titolo': 'シーン',
  'calc.metodo.contesto.testo':
    '屋内では下限に留め（−1）、夜や屋外では上限へ（+1）増やし、首筋と胸の中央を加えます。',
  'calc.metodo.pelle.titolo': '肌質',
  'calc.metodo.pelle.testo':
    '乾燥肌は香りを留めにくいため保湿して +1 回。脂性肌はよく固定されますが香りが温もるため −1 回。',
  'calc.notaBene': '補足。',
  'calc.notaFinale':
    '計算機の推定は出発点です。使い始めてから肌の反応をメモし、自分に合うよう調整してください。',

  'calc.consiglio.pelleSecca':
    '乾燥肌：無香料のクリームを塗って数分待ってから付けると、香りが密着し、立ち上がりも穏やかになります。',
  'calc.consiglio.pelleGrassa':
    '混合肌・脂性肌：皮脂が香りを留めますが、体温で変化が早くなります。下限から始め、デカントで付け足してください。',
  'calc.consiglio.pelleNormale':
    '普通肌：範囲の中央値から始め、最初の 1 時間の変化を観察してください。',
  'calc.consiglio.climaCaldo':
    '暑い時期：揮発は早いものの、増やしすぎると空気が飽和します。少なめに、肌を保湿し、午後に軽く付け足すのがおすすめです。',
  'calc.consiglio.climaFreddo':
    '寒い時期：肌が香りを留めにくくなります。衣服で覆われるポイントを選び、範囲の上限を活かしてください。',
  'calc.consiglio.climaMite':
    '穏やかな気候：標準的な回数で香りの個性をよく表現できます。',
  'calc.consiglio.contestoUfficio':
    '屋内：下限に留め、手首や肘の内側など、相手の顔から離れた場所に付けてください。',
  'calc.consiglio.contestoQuotidiano':
    '日常使い：中程度の回数で、5〜6 時間後に付け足すのみ。異なる香水は重ねないでください。',
  'calc.consiglio.contestoSera':
    '夜や屋外：範囲の上限まで増やし、首筋と胸の中央を加えると包み込むような香り立ちに。',
  'calc.consiglio.concentrazioneAlta':
    '高濃度：各ポイント 1 タッチでほぼ十分、特に保湿された肌で効果的です。',
  'calc.consiglio.concentrazioneLeggera':
    '低濃度：15〜20 cm 離して噴霧し、3〜4 時間後に付け直してください。',
  'calc.consiglio.tessuti': '衣類：{nota}',

  'bodymap.aria': '身体の塗布ポイント図',
  'bodymap.etichetta.retro': '{label}（背面側）',
  'bodymap.etichetta.consigliato': '{label} — おすすめ',
  'bodymap.tooltip': '{label} — {zona}',
  'bodymap.legenda.consigliato': 'おすすめ',
  'bodymap.legenda.facoltativo': '任意',
  'bodymap.legenda.zonaPosteriore': '背面側',

  'confronta.meta.titolo': '香水の比較 — Sillage',
  'confronta.eyebrow': '選ぶためのツール',
  'confronta.hero.titolo': '{enfasi}を比べる',
  'confronta.hero.fragranze': 'フレグランス',
  'confronta.hero.descrizione':
    '{n} / {max} 本を選択中。テーブルをスクロールして、個性、参考価格、推定効き、季節、香りのピラミッドを比べてみてください。',
  'confronta.completo': '比較完了',
  'confronta.aggiungiProfilo': '香水を追加',
  'confronta.svuota': 'クリア',
  'confronta.importato': 'インポート',

  'confronta.notify.aggiunto': '比較に追加しました',
  'confronta.notify.rimosso': '{nome} を比較から削除しました',
  'confronta.notify.svuotato': '比較をクリアしました',

  'confronta.vuoto.aria': '空の比較',
  'confronta.vuoto.titolo': '比較はまだ空です',
  'confronta.vuoto.descrizione':
    '{min}〜{max} 本の香水を横並びで比較：1 ml あたりのコスト、持続力、拡散力、季節、シーン、香りのピラミッド。すべての香水に共通するノートは強調表示されます。',
  'confronta.vuoto.testo':
    'カタログまたは下のセレクターから {min} 本以上選んでください。カタログの詳細ページにある「{pulsante}」ボタンからも追加できます。',
  'confronta.vuoto.scegli': '香水を選ぶ',
  'confronta.vuoto.sfoglia': 'カタログを見る',
  'confronta.vuoto.popolariTitolo': '人気の一本から始める',
  'confronta.vuoto.popolariTesto': 'ワンクリックで比較に追加できます。',

  'confronta.selettore.titolo': '比較に追加',
  'confronta.selettore.descrizione':
    '{min}〜{max} 本を選んでください。いつでも追加・削除できます。',
  'confronta.selettore.fine': '完了',
  'confronta.selettore.selezionati': '{n} / {max} 本を選択中',
  'confronta.selettore.placeholder': '名前、ブランド、ファミリー、ノートで検索…',
  'confronta.selettore.cercaAria': '比較に追加する香水を検索',
  'confronta.selettore.nessunRisultato':
    '「{q}」に該当する香水がありません。別の名前、ブランド、ノートをお試しください。',
  'confronta.selettore.aggiungi': '追加',
  'confronta.selettore.aggiungiAria': '{brand} の {nome} を比較に追加',

  'confronta.avviso.unoSolo':
    '{n} 本しか選択されていません。共通ノート、季節レーダー、比較サマリーを表示するには、もう 1 本追加してください。',
  'confronta.avviso.aggiungiSecondo': '2 本目を追加',

  'confronta.gruppo.identita': '個性',
  'confronta.gruppo.prezzi': '参考価格',
  'confronta.gruppo.prestazioni': '推定効き',
  'confronta.gruppo.stagioni': '季節と時間帯',
  'confronta.gruppo.piramide': '香りのピラミッドとアコード',

  'confronta.riga.famiglia': '香りのファミリー',
  'confronta.riga.concentrazione': '濃度',
  'confronta.riga.genere': '印象のジェンダー',
  'confronta.riga.anno': '発売年',
  'confronta.riga.profumiere': '調香師',
  'confronta.riga.tipoBrand': 'ブランド種別',
  'confronta.riga.prezzoPartenza': '最安価格',
  'confronta.riga.formatoPieno': 'フルサイズ容量',
  'confronta.riga.costoMl': '1 ml あたりのコスト',
  'confronta.riga.fasciaPrezzo': '価格帯',
  'confronta.riga.migliorEuroMl': '最良 €/ml',
  'confronta.riga.formatiDisponibili': '展開容量',
  'confronta.riga.longevita': '持続力',
  'confronta.riga.scia': '拡散力 / サージュ',
  'confronta.riga.proiezione': 'プロジェクション',
  'confronta.riga.versatilita': '汎用性',
  'confronta.riga.qualitaPrezzo': 'コストパフォーマンス',
  'confronta.riga.valutazioneMedia': '平均評価',
  'confronta.riga.giornoNotte': '昼 / 夜',
  'confronta.riga.occasioni': 'シーン',
  'confronta.riga.noteTesta': 'トップノート',
  'confronta.riga.noteCuore': 'ミドルノート',
  'confronta.riga.noteFondo': 'ベースノート',
  'confronta.riga.accordi': '主なアコード',

  'confronta.cella.formatoPiuPiccolo': '最小容量',
  'confronta.cella.sulFormatoPieno': 'フルサイズ換算',
  'confronta.cella.formati_one': '{n} 種類',
  'confronta.cella.formati_other': '{n} 種類',
  'confronta.cella.longevitaTesto': '{min}〜{max} 時間 · {punteggio}/5',
  'confronta.cella.sciaTesto': '{scia} · {punteggio}/5',
  'confronta.cella.giorno': '昼',
  'confronta.cella.notte': '夜',

  'confronta.comuni.aria': '共通する香りのノート',
  'confronta.comuni.titolo': '共通ノート',
  'confronta.comuni.sottotitolo': '下のピラミッドでアンバー色に強調',
  'confronta.comuni.nessuna':
    '選択した香水すべてに共通するノートはありません。異なる香りのプロフィールを比較しています。各行のピラミッドを見て、部分的な類似点を探してみてください。',

  'confronta.tabella.aria': '比較テーブル',
  'confronta.tabella.caption': '{profumi} の詳細比較',
  'confronta.tabella.profilo': 'プロフィール',
  'confronta.tabella.rimuoviAria': '{nome} を比較から削除',
  'confronta.tabella.rimuoviTitle': '比較から削除',
  'confronta.notaPrezziTitolo': '価格について。',
  'confronta.notaPrestazioniTitolo': '効きについて。',

  'confronta.radar.aria': '季節適性の比較レーダー',
  'confronta.radar.titolo': '季節のバランス',
  'confronta.radar.descrizione':
    '各季節の推定適性（0〜100）。面積が広いほど、一年を通して幅広く使えるフレグランスです。',

  'confronta.sintesi.titolo': '比較サマリー',
  'confronta.sintesi.intro':
    '選択した他の香水との比較から導いた、強みと留意点。',
  'confronta.sintesi.idealePer': 'おすすめの場面',
  'confronta.sintesi.puntiForza': '強み',
  'confronta.sintesi.daTenerePresente': '留意点',
  'confronta.sintesi.scheda': '詳細ページ',
  'confronta.sintesi.schedaAria': '{nome} の詳細ページを開く',
  'confronta.sintesi.stagioneMigliore': '最も似合う季節：{stagione}（{valore}/100）',
  'confronta.sintesi.contesti': 'シーン：{contesti}',
  'confronta.sintesi.piuGiorno': '昼により適する（{valore}/100）',
  'confronta.sintesi.piuSera': '夜により適する（{valore}/100）',
  'confronta.sintesi.equilibrato': '昼と夜のバランスがよい',
  'confronta.sintesi.longevitaMassima':
    '比較中で最も長い持続（{punteggio}/5、{min}〜{max} 時間）',
  'confronta.sintesi.sciaPiuPresente':
    '最も存在感のある香り立ち（{scia}、{punteggio}/5）',
  'confronta.sintesi.piuVersatile': '最も汎用性が高い（{punteggio}/5）',
  'confronta.sintesi.migliorQualitaPrezzo': '最良のコストパフォーマンス（{punteggio}/5）',
  'confronta.sintesi.costoMlPiuBasso':
    '1 ml あたりのコストが最安（フルサイズで {prezzo}/ml）',
  'confronta.sintesi.valutazioneMedia': '平均評価 {punteggio}/5',
  'confronta.sintesi.resaStimata': '推定効き {min}〜{max} 時間、拡散力 {scia}',
  'confronta.sintesi.costoMlPiuAlto':
    '比較中で 1 ml あたりのコストが最高（フルサイズで {prezzo}/ml）',
  'confronta.sintesi.pocoIndicato': '{stagione}にはあまり向かない（{valore}/100）',
  'confronta.sintesi.sciaImportante':
    '強い香り立ち：オフィスや屋内では推奨範囲の下限に留める',
  'confronta.sintesi.concentrazioneAlta':
    '高濃度：特に敏感な肌では数回のタッチで十分',
  'confronta.sintesi.nessunaControindicazione':
    '比較上、特に留意すべき点は見当たりません',

  'confronta.cta.testo':
    '選択を変えたいですか？ 香水を追加するか、比較をクリアしてやり直してください。',
  'confronta.cta.catalogo': 'カタログへ',
  'confronta.cta.svuota': '比較をクリア',

  'coll.titoloDocumento': 'マイコレクション — Sillage',
  'coll.eyebrow': 'あなただけの空間',
  'coll.titoloPrima': 'マイ',
  'coll.titoloEnfasi': 'コレクション',
  'coll.intro':
    'お気に入り、所持している香水、ウィッシュリストを一か所にまとめ、ブラウザ内だけに保存します。新しいフレグランスをカタログへインポートするツールや、データのエクスポートもここにあります。',
  'coll.importaProfumi': '香水をインポート',
  'coll.vaiCatalogo': 'カタログ',

  'coll.tabTutti': 'すべて',
  'coll.tabPreferiti': 'お気に入り',
  'coll.tabPosseduti': '所持',
  'coll.tabWishlist': 'ウィッシュリスト',
  'coll.tabStrumenti': 'ツールとインポート',
  'coll.sezioniAria': 'コレクションのタブ',
  'coll.contenutiAria': '選択したタブの内容',

  'coll.statPosseduti': '所持',
  'coll.statWishlist': 'ウィッシュリスト',
  'coll.statPreferiti': 'お気に入り',
  'coll.statValore': '所持香水の推定価格',
  'coll.budgetPrima': 'ウィッシュリストを揃えるには少なくとも',
  'coll.budgetDopo': 'が必要です（Retail 容量の最安価格の合計）。',

  'coll.importaProfumiSotto': 'CSV または JSON、ファイルからまたはテキストの貼り付けで',
  'coll.importaDescPrima':
    '自分のフレグランスをカタログに追加できます。このブラウザに保存され、検索・比較・コレクションへの追加が可能になります。インポートした香水には',
  'coll.badgeImportato': 'インポート',
  'coll.importaDescDopo': 'のバッジが付き、編集カタログとは分けて管理されます。',
  'coll.apriImportazione': 'インポートを開く',
  'coll.scaricaModelloCsv': 'CSV テンプレートをダウンロード',
  'coll.toastModelloScaricato': 'CSV テンプレートをダウンロードしました',

  'coll.esportaTitolo': 'データをエクスポート',
  'coll.esportaSotto': 'JSON でバックアップ、サーバーは介しません',
  'coll.esportaDesc':
    'お気に入り、所持、ウィッシュリスト、比較、正規品チェックリスト、インポートした香水をまとめてダウンロードできます。インポート香水のファイルはそのままインポートで読み込める形式のため、別のブラウザへ移す際にも使えます。',
  'coll.esportaDati': '個人データをエクスポート',
  'coll.esportaImportati': 'インポートした香水をエクスポート（{n}）',
  'coll.toastBackupScaricato': '個人データのバックアップをダウンロードしました',
  'coll.toastImportatiEsportati': 'インポートした香水を JSON でエクスポートしました',

  'coll.profumiImportati': 'インポートした香水',
  'coll.gestisciImportati': 'カタログに追加したフレグランスを管理します。',
  'coll.nessunImportato': 'まだ個人の香水をインポートしていません。',
  'coll.importatiVuoto':
    '「インポートを開く」から CSV や JSON を読み込むか、CSV テンプレートをダウンロードしてデータを入力してください。',
  'coll.scheda': '詳細ページ',
  'coll.rimossoImportato': '{nome} をインポート香水から削除しました',
  'coll.rimuoviImportatoAria': '{nome} をインポート香水から削除',
  'coll.rimuoviImportatoTitolo': 'インポート香水を削除',

  'coll.datiTitolo': 'データの保存先',
  'coll.datiDescPrima':
    'Sillage にはアカウントもサーバーもありません。お気に入り、コレクション、比較、チェックリスト、インポートした香水は、このブラウザの',
  'coll.datiDescDopo':
    'に保存されます。端末を替える場合や閲覧データを削除する場合は、上のエクスポートでバックアップしてください。',
  'coll.datiVocePreferiti': '保存したお気に入り',
  'coll.datiVoceCollezione': '所持とウィッシュリスト',
  'coll.datiVoceConfronto': '比較に選んだ香水',
  'coll.datiVoceCustom': 'インポートした香水',
  'coll.datiVoceChecklist': '各ページのチェックリスト',
  'coll.datiVoceUltimaRicerca': '直近のカタログ絞り込み条件',

  'coll.coperturaAria': '所持コレクションのカバレッジ',
  'coll.coperturaEyebrow': '所持香水のカバレッジ',
  'coll.coperturaTitolo': 'あなたの棚に何があるか',
  'coll.coperturaDesc':
    '所持フレグランスが各ファミリー、季節、シーン、価格帯をどれだけ網羅しているか。1 本で複数をカバーすることもあります。',
  'coll.coperturaBadge_one': '{n} 本の所持香水',
  'coll.coperturaBadge_other': '{n} 本の所持香水',
  'coll.barraAria': '{label}：{totale} 件中 {count} 件（{pct}%）',
  'coll.famiglieOlfattive': '香りのファミリー',
  'coll.stagioni': '季節',
  'coll.occasioni': 'シーン',
  'coll.fascePrezzo': '価格帯',
  'coll.stagioniNota': '季節スコア ≥ 60/100 のフレグランスを数えています。',
  'coll.famiglieScoperteTitolo': 'まだ未開拓のファミリー：',
  'coll.famiglieScoperteElenco': '{elenco}。',
  'coll.coperturaCompleta':
    'すべて網羅：どの香りのファミリーにも 1 本以上揃っています。',

  'coll.vuotoPreferitiTitolo': 'まだお気に入りはありません',
  'coll.vuotoPreferitiTesto':
    'カタログの詳細ページでハートをタップすると、好きな香水をここで見返せます。',
  'coll.vuotoPossedutiTitolo': '所持している香水がありません',
  'coll.vuotoPossedutiTesto':
    'すでに棚にあるボトルを登録すると、ファミリー・季節・シーン・価格帯ごとのカバレッジが確認できます。',
  'coll.vuotoWishlistTitolo': 'ウィッシュリストは空です',
  'coll.vuotoWishlistTesto':
    '試したい・欲しい香水をマークすると、揃えるための目安予算も計算します。',
  'coll.vuotoTuttiTitolo': 'コレクションはまだ空です',
  'coll.vuotoTuttiTesto':
    '所持している香水、夢見ている香水、お気に入りを保存しましょう。すべてブラウザ内で、アカウント不要です。',
  'coll.sfogliaCatalogo': 'カタログを見る',

  'coll.elencoUnita_one': 'このタブの香水',
  'coll.elencoUnita_other': 'このタブの香水',
  'coll.salvataggioAutomatico': 'ブラウザに自動保存',

  'importModal.titolo': '香水をインポート',
  'importModal.descrizione':
    'CSV または JSON ファイル、あるいはテキストの貼り付けからフレグランスをカタログに追加します。インポートした香水はこのブラウザ内にのみ保存されます。',
  'importModal.annulla': 'キャンセル',
  'importModal.importa': '香水をインポート',
  'importModal.importaN_one': '{n} 本をインポート',
  'importModal.importaN_other': '{n} 本をインポート',

  'importModal.formatoAuto': '自動判定',
  'importModal.formatoJson': 'JSON',
  'importModal.formatoCsv': 'CSV',
  'importModal.formatoAria': 'データ形式',

  'importModal.erroreFileGrande':
    'ファイルが 2 MB を超えています。小さくするか、インポートしたいレコードだけを貼り付けてください。',
  'importModal.erroreFileVuoto': 'ファイルが空です。',
  'importModal.erroreFileLettura':
    'ファイルを読み込めませんでした。もう一度お試しになるか、内容をテキスト欄に貼り付けてください。',
  'importModal.erroreContenutoIllegibile':
    '内容を読み取れません。形式を確認して再度お試しください。',

  'importModal.toastImportati_one': '{n} 本の香水をカタログにインポートしました',
  'importModal.toastImportati_other': '{n} 本の香水をカタログにインポートしました',
  'importModal.toastIgnorati_one': '既に登録済みのため {n} 件を無視しました',
  'importModal.toastIgnorati_other': '既に登録済みのため {n} 件を無視しました',
  'importModal.toastModelloScaricato': 'CSV テンプレートをダウンロードしました',

  'importModal.fileCaricato': '読み込んだファイル：{nome}',
  'importModal.trascinaFile': '.csv または .json ファイルをここにドラッグ',
  'importModal.limiteInfo':
    '上限 2 MB。CSV では列の区切りにセミコロン（;）、リストには縦棒（|）を使用してください。',
  'importModal.scegliFile': 'ファイルを選ぶ',
  'importModal.scaricaModello': 'CSV テンプレートをダウンロード',
  'importModal.scegliFileAria': 'インポートする CSV または JSON ファイルを選択',

  'importModal.incollaEtichetta': 'または、ここに内容を貼り付け',
  'importModal.placeholderEsempio':
    '[{"nome": "Ambra Esempio", "brand": "Atelier Esempio", "famiglia_principale": "Ambrata", "concentrazione": "EDP", "piramide": {"testa": ["Bergamotto"], "cuore": ["Ambra"], "fondo": ["Vaniglia"]}, "prezzo_100ml": 120}]',
  'importModal.analizza': '内容を解析',
  'importModal.svuota': 'クリア',

  'importModal.pronti': '準備完了',
  'importModal.errori': 'エラー',
  'importModal.avvisi': '警告',
  'importModal.prontiLista': 'インポート可能な香水',
  'importModal.nessunValido':
    '有効な香水がありません。指摘されたエラーを修正して再度解析してください。',
  'importModal.erroriTitolo': '修正が必要なエラー（{n}）',
  'importModal.avvisiTitolo': '警告（{n}）',
  'importModal.riepilogo':
    '有効な {n} 本の香水をすぐにインポートできます。エラーのある行は無視されます。',

  'importModal.guidaTitolo': '対応形式：JSON と CSV',
  'importModal.guidaJsonTitolo': 'JSON.',
  'importModal.guidaJson':
    'オブジェクトの配列（または `{ "profumi": [...] }`）。`nome`、`brand`、`famiglia_principale`、`concentrazione` と、ピラミッドの少なくとも 1 つのノートが必須です。その他の項目には妥当な既定値があるため、たとえば `prezzo_100ml` だけで容量や指標が自動生成されます。',
  'importModal.guidaCsvTitolo': 'CSV.',
  'importModal.guidaCsv':
    '1 行目に列名、区切り文字は `;`、リストは `|` 区切り。CSV テンプレートをダウンロードすると全列と記入例を確認できます。許容されるファミリー：{famiglie}. 濃度：{concentrazioni}.',

  'imp.riga': '行 {n}',

  'imp.errNome': '{riga}：必須項目 "nome" がありません。',
  'imp.errBrand': '{riga}：必須項目 "brand" がありません。',
  'imp.errFamiglia':
    '{riga}（{nome}）：香りのファミリーが未入力または無効です。次から選んでください：{famiglie}。',
  'imp.errConcentrazione':
    '{riga}（{nome}）：濃度が未入力または無効です。使用可能：Eau Fraîche, EDC, EDT, EDP, Parfum, Extrait, Olio, Body Mist。',
  'imp.errNote':
    '{riga}（{nome}）：トップ・ミドル・ベースのいずれかに少なくとも 1 つのノートを入力してください。',

  'imp.avvTipoBrand':
    '{riga}（{nome}）：tipo_brand が未入力または未認識のため "Designer" を設定しました。',
  'imp.avvAnno': '{riga}（{nome}）：年が未入力のため {anno} を設定しました。',
  'imp.avvAccordi':
    '{riga}（{nome}）：アコードが未入力のため、ファミリーから自動生成しました。',
  'imp.avvFormatoNonValido':
    '{riga}（{nome}）：無効な価格フォーマットを 1 件無視しました。',
  'imp.avvFormatoBlocco':
    '{riga}（{nome}）：価格フォーマット "{blocco}" は無効なため無視しました。',
  'imp.avvPrezziGenerati':
    '{riga}（{nome}）：基準価格 {prezzo} から価格フォーマットを自動生成しました。',
  'imp.avvOccasioni':
    '{riga}（{nome}）：シーンが未入力のため "Quotidiano" を設定しました。',
  'imp.avvIdDuplicato':
    '{riga}（{nome}）：id "{id}" が既に存在するため "{nuovoId}" に変更しました。',

  'imp.errVuoto':
    '内容が空です。JSON や CSV を貼り付けるか、ファイルを読み込んでください。',
  'imp.errJsonNonValido':
    'JSON が無効です。カンマ、括弧、引用符を確認してください。',
  'imp.errJsonSenzaProfumi':
    'JSON に香水が含まれていません。オブジェクトの配列（または { "profumi": [...] }）が必要です。',
  'imp.errCsvVuoto':
    'CSV が空か、データ行がありません。1 行目に列名を入力してください。',

  'imp.nonDichiarato': '未掲載',
  'imp.descrizioneDefault': '{famiglia} の構成、{note} のノートを備えた香り。',
  'imp.altFlacone': '{brand} の {nome} のボトル',
  'imp.noteTessuti':
    'ほとんどの生地に安全：15〜20 cm 離して噴霧し、シルク、リネン、白いデリケートな衣類ではまず目立たない所で試してください。',
  'imp.avvertenzaPolsi':
    '塗布後に手首をこすり合わせないでください。摩擦で熱が加わり、トップノートの揮発が早まります。',
  'imp.avvertenzaPelle':
    'ひげ剃り直後、脱毛後、炎症や傷のある肌への使用は避けてください。アルコールがしみたり赤みが出ることがあります。',
  'imp.avvertenzaOcchi':
    '目元・顔・粘膜には噴霧しないでください。健康で乾いた肌にのみ塗布してください。',

  'imp.canaleBoutiqueCatena': '公式ブティック／ビューティーチェーン',
  'imp.canaleFormatoFamiglia': 'ファミリーサイズ／オンライン比較サイト',
  'imp.canaleCampioncino': '公式サンプル／トライアル',
  'imp.canaleDecant': '専門零售商のデカント／サンプル',
  'imp.canaleProfumeria': '正規プロフュメリー／オンライン比較サイト',
  'imp.canaleTester': '外箱なしテスター／専門零售商',
  'imp.canaleComparatore': '一般のオンライン比較サイト',

  'imp.layering.muschioBianco': 'ホワイトムスク',
  'imp.layering.cremaNeutraIdratante': '無香料の保湿クリーム',
  'imp.layering.legniChiari': 'ライトウッディ（シダー、ベチバー）',
  'imp.layering.vanigliaLeggera': '軽やかなバニラ',
  'imp.layering.legniCremosi': 'クリーミーなウッディ（サンダルウッド）',
  'imp.layering.irisPolveroso': 'パウダリーなアイリス',
  'imp.layering.ambraGrigia': 'アンバーグリス',
  'imp.layering.vanigliaBourbon': 'ブルボンバニラ',
  'imp.layering.legniSpeziati': 'スパイシーなウッディ',
  'imp.layering.incensoOBenzoino': 'インセンスまたはベンゾイン',
  'imp.layering.legniTostati': 'ローストウッディ（サンダルウッド、シダー）',
  'imp.layering.agrumiFreschi': 'フレッシュなシトラス',
  'imp.layering.vetiver': 'ベチバー',
  'imp.layering.patchouli': 'パチュリ',
  'imp.layering.rosa': 'ローズ',
  'imp.layering.lavanda': 'ラベンダー',
  'imp.layering.legniSecchi': 'ドライウッディ',
  'imp.layering.legnoDiCedro': 'シダーウッド',
  'imp.layering.spezieDolci': 'スイートスパイス（シナモン、カルダモン）',
  'imp.layering.legniScuri': 'ダークウッディ',
  'imp.layering.ambra': 'アンバー',
  'imp.layering.isoESuper': 'Iso E Super',
  'imp.layering.florealiBianchi': 'ホワイトフローラル',
  'imp.layering.vaniglia': 'バニラ',

  'imp.stili.casualPulito': 'きれいめカジュアル',
  'imp.stili.smartCasual': 'スマートカジュアル',
  'imp.stili.eleganteEstivo': 'サマーエレガンス',
  'imp.stili.eleganteRomantico': 'ロマンチック・エレガンス',
  'imp.stili.sartorialeMorbido': '柔らかなテーラード',
  'imp.stili.cappottoEMaglia': 'コートとニット',
  'imp.stili.sartorialeSerale': 'イブニングテーラード',
  'imp.stili.eleganteInvernale': 'ウィンターエレガンス',
  'imp.stili.totalBlack': 'オールブラック',
  'imp.stili.casualChic': 'カジュアルシック',
  'imp.stili.seraDInverno': '冬の夜',
  'imp.stili.streetwearCurato': '上質なストリートウェア',
  'imp.stili.sportivoUrbano': 'アーバンスポーティ',
  'imp.stili.sartorialeElegante': 'エレガントなテーラード',
  'imp.stili.ufficioFormale': 'フォーマルオフィス',
  'imp.stili.lookRetro': 'レトロルック',
  'imp.stili.seraleRilassato': 'リラックスした夜の装い',
  'imp.stili.casualEstivo': 'サマーカジュアル',
  'imp.stili.sportivoPulito': 'きれいめスポーティ',
  'imp.stili.chinosECamicia': 'チノパンとシャツ',
  'imp.stili.bikerPelle': 'ライダース／レザー',
  'imp.stili.sartorialeScuro': 'ダークテーラード',
  'imp.stili.seraleRockChic': 'ロックシックな夜',
  'imp.stili.minimalPulito': 'ミニマルで清潔',
  'imp.stili.loungewearCurato': '上質なラウンジウェア',
  'imp.stili.sartorialeAutunnale': 'オータムテーラード',
  'imp.stili.seraleElegante': 'エレガントな夜の装い',
  'imp.stili.casualDiCarattere': '個性派カジュアル',
  'coll.scontrinoEyebrow': 'ウィッシュリストのレシート',
  'coll.scontrinoTitolo': '欲しいもののレシート',
  'coll.scontrinoDesc': 'ウィッシュリストの香水が、印刷して切り取って持ち歩けるレシートに変わります。小売の開始価格、その場で更新される合計、送料や予備費のための任意の上乗せつき。',
  'coll.scontrinoChipPrezzi': '小売の開始価格',
  'coll.scontrinoChipExtra': '任意の予備費 0〜15%',
  'coll.scontrinoMessaggio': '次の香りの跡は、あなたのもの。',
  'coll.scontrinoAltri': 'その他の香水（{n}）',
  'ricevuta.totale': '合計',
  'ricevuta.subtotale': '小計',
  'ricevuta.tassa': '税 {pct}%',
  'ricevuta.extra': '予備費 {pct}%',
  'ricevuta.extraGruppo': '予備費',
  'ricevuta.nessuno': 'なし',
  'ricevuta.ordine': '注文 {n}',
  'ricevuta.aria': '{store} のレシート',
  'ricevuta.azione.stampa': 'レシートを印刷',
  'ricevuta.azione.stampaInCorso': '印刷中',
  'ricevuta.azione.strappa': 'レシートを切り取る',
  'ricevuta.azione.nuovo': '新しいレシート',
  'ricevuta.stato.pronto': '準備完了',
  'ricevuta.stato.stampa': '印刷中',
  'ricevuta.stato.strappa': '引いて切る',
  'ricevuta.stato.grazie': 'ありがとう',
  'dashboard.visore.aria': '{brand}の{name}の3Dボトル：ドラッグまたは矢印キーで360°回転できます',
  'dashboard.visore.ruolo': '回転する3Dボトル',
  'dashboard.visore.suggerimento': 'ドラッグで回転',
  'dashboard.visore.ruota': '自動回転',
  'dashboard.visore.ferma': '回転を停止',
  'dashboard.visore.reimposta': '正面に戻す',
};

export default dizionario;
