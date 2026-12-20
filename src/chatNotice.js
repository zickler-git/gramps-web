// The notice under the prompt of the AI assistant: which model answers, what
// it sees and that it has no internet access. The model comes from the
// frontend config (`chatModel` in config.js, written by the server from its
// LLM_MODEL setting); the texts are kept here, in the languages of the
// interface, as they are not part of Gramps Web's translations. Regional
// variants fall back to their language (de_AT to de).

const NOTICES = {
  ar: {
    model: 'النموذج: {model}.',
    text: 'يرى المساعد شجرة العائلة ووثائق هذا الموقع فقط. أما المعلومات العامة (التاريخ، الأرشيفات، لغات السجلات القديمة) فيقدّمها من معرفة النموذج نفسه ويميّزها بشكل منفصل. لا يمكنه الوصول إلى الإنترنت.',
  },
  ba: {
    model: 'Модель: {model}.',
    text: 'Ярҙамсы ғаилә ағасын һәм был сайттың документтарын ғына күрә. Дөйөм белешмәне (тарих, архивтар, иҫке документтарҙың телдәре) ул модельдең үҙ белемдәренән бирә һәм уны айырым билдәләй. Уның интернетҡа инеү мөмкинлеге юҡ.',
  },
  bg: {
    model: 'Модел: {model}.',
    text: 'Асистентът вижда само родословното дърво и документите в този сайт. Общата справка (история, архиви, езици на старите документи) дава от собствените знания на модела и я отбелязва отделно. Няма достъп до интернет.',
  },
  br: {
    model: 'Patrom: {model}.',
    text: "Ne wel ar skoazeller nemet gwezenn ar familh ha teulioù al lec'hienn-mañ. An titouroù hollek (istor, dielloù, yezhoù an teulioù kozh) a ro diwar anaoudegezh ar patrom e-unan hag e verk anezho a-ziforc'h. N'en deus ket tizh d'ar genrouedad.",
  },
  ca: {
    model: 'Model: {model}.',
    text: "L'assistent només veu l'arbre familiar i els documents d'aquest lloc. La informació general (història, arxius, llengües dels documents antics) la treu del coneixement propi del model i la marca a part. No té accés a internet.",
  },
  cs: {
    model: 'Model: {model}.',
    text: 'Asistent vidí jen rodokmen a dokumenty na tomto webu. Obecné informace (historie, archivy, jazyky starých záznamů) čerpá z vlastních znalostí modelu a označuje je zvlášť. Nemá přístup k internetu.',
  },
  da: {
    model: 'Model: {model}.',
    text: 'Assistenten ser kun stamtræet og dokumenterne på dette websted. Generel baggrundsviden (historie, arkiver, sprogene i gamle kilder) kommer fra modellens egen viden og markeres for sig. Den har ikke adgang til internettet.',
  },
  de: {
    model: 'Modell: {model}.',
    text: 'Der Assistent sieht nur den Stammbaum und die Dokumente dieser Website. Allgemeines Hintergrundwissen (Geschichte, Archive, Sprachen alter Quellen) stammt aus dem eigenen Wissen des Modells und wird gesondert gekennzeichnet. Er hat keinen Internetzugang.',
  },
  el: {
    model: 'Μοντέλο: {model}.',
    text: 'Ο βοηθός βλέπει μόνο το γενεαλογικό δέντρο και τα έγγραφα αυτού του ιστότοπου. Τις γενικές πληροφορίες (ιστορία, αρχεία, γλώσσες παλαιών εγγράφων) τις δίνει από τις γνώσεις του ίδιου του μοντέλου και τις σημειώνει χωριστά. Δεν έχει πρόσβαση στο διαδίκτυο.',
  },
  en: {
    model: 'Model: {model}.',
    text: "The assistant sees only the family tree and the documents on this site. General background (history, archives, the languages of old records) comes from the model's own knowledge and is marked separately. It has no internet access.",
  },
  eo: {
    model: 'Modelo: {model}.',
    text: 'La asistanto vidas nur la genealogian arbon kaj la dokumentojn de ĉi tiu retejo. Ĝeneralajn informojn (historio, arkivoj, lingvoj de malnovaj dokumentoj) ĝi donas el la propra scio de la modelo kaj markas ilin aparte. Ĝi ne havas aliron al la interreto.',
  },
  es: {
    model: 'Modelo: {model}.',
    text: 'El asistente solo ve el árbol familiar y los documentos de este sitio. La información general (historia, archivos, idiomas de los documentos antiguos) procede del conocimiento propio del modelo y se marca aparte. No tiene acceso a internet.',
  },
  fi: {
    model: 'Malli: {model}.',
    text: 'Avustaja näkee vain sukupuun ja tämän sivuston asiakirjat. Yleistiedot (historia, arkistot, vanhojen asiakirjojen kielet) se antaa mallin omasta tietämyksestä ja merkitsee ne erikseen. Sillä ei ole pääsyä internetiin.',
  },
  fr: {
    model: 'Modèle : {model}.',
    text: "L'assistant ne voit que l'arbre familial et les documents de ce site. Les informations générales (histoire, archives, langues des documents anciens) proviennent des connaissances propres du modèle et sont signalées à part. Il n'a pas accès à Internet.",
  },
  ga: {
    model: 'Samhail: {model}.',
    text: 'Ní fheiceann an cúntóir ach crann an teaghlaigh agus doiciméid an tsuímh seo. Tagann eolas ginearálta (stair, cartlanna, teangacha seantaifead) ó eolas na samhla féin agus marcáiltear ar leith é. Níl rochtain aige ar an idirlíon.',
  },
  he: {
    model: 'מודל: {model}.',
    text: 'העוזר רואה רק את עץ המשפחה ואת המסמכים באתר זה. מידע כללי (היסטוריה, ארכיונים, שפות של רשומות ישנות) הוא נותן מהידע של המודל עצמו ומסמן אותו בנפרד. אין לו גישה לאינטרנט.',
  },
  hr: {
    model: 'Model: {model}.',
    text: 'Asistent vidi samo obiteljsko stablo i dokumente ove stranice. Opće informacije (povijest, arhivi, jezici starih zapisa) daje iz vlastitog znanja modela i označava ih zasebno. Nema pristup internetu.',
  },
  hu: {
    model: 'Modell: {model}.',
    text: 'Az asszisztens csak a családfát és az oldal dokumentumait látja. Az általános háttérinformációkat (történelem, levéltárak, régi iratok nyelvei) a modell saját tudásából adja, és külön jelöli. Nincs internet-hozzáférése.',
  },
  id: {
    model: 'Model: {model}.',
    text: 'Asisten hanya melihat pohon keluarga dan dokumen di situs ini. Informasi umum (sejarah, arsip, bahasa catatan lama) berasal dari pengetahuan model itu sendiri dan ditandai terpisah. Asisten tidak memiliki akses internet.',
  },
  is: {
    model: 'Líkan: {model}.',
    text: 'Aðstoðarmaðurinn sér aðeins ættartréð og skjöl þessarar síðu. Almennan fróðleik (sögu, skjalasöfn, tungumál gamalla skjala) sækir hann í eigin þekkingu líkansins og merkir hann sérstaklega. Hann hefur ekki aðgang að netinu.',
  },
  it: {
    model: 'Modello: {model}.',
    text: "L'assistente vede solo l'albero genealogico e i documenti di questo sito. Le informazioni generali (storia, archivi, lingue dei documenti antichi) provengono dalle conoscenze proprie del modello e sono indicate a parte. Non ha accesso a Internet.",
  },
  ja: {
    model: 'モデル: {model}。',
    text: 'アシスタントが参照できるのは、このサイトの家系図と資料だけです。一般的な情報（歴史、公文書館、古い記録の言語など）はモデル自身の知識に基づき、別に明示します。インターネットにはアクセスできません。',
  },
  ko: {
    model: '모델: {model}.',
    text: '어시스턴트는 이 사이트의 가계도와 문서만 볼 수 있습니다. 일반 정보(역사, 기록 보관소, 옛 기록의 언어)는 모델 자체의 지식에서 제공하며 따로 표시합니다. 인터넷에는 접속할 수 없습니다.',
  },
  lt: {
    model: 'Modelis: {model}.',
    text: 'Asistentas mato tik giminės medį ir šios svetainės dokumentus. Bendrą informaciją (istoriją, archyvus, senų dokumentų kalbas) jis pateikia iš paties modelio žinių ir pažymi atskirai. Jis neturi prieigos prie interneto.',
  },
  lv: {
    model: 'Modelis: {model}.',
    text: 'Asistents redz tikai dzimtas koku un šīs vietnes dokumentus. Vispārīgu informāciju (vēsture, arhīvi, veco dokumentu valodas) tas sniedz no paša modeļa zināšanām un atzīmē atsevišķi. Tam nav piekļuves internetam.',
  },
  mk: {
    model: 'Модел: {model}.',
    text: 'Асистентот го гледа само семејното стебло и документите на оваа страница. Општите информации (историја, архиви, јазици на старите документи) ги дава од сопственото знаење на моделот и ги означува посебно. Нема пристап до интернет.',
  },
  nb: {
    model: 'Modell: {model}.',
    text: 'Assistenten ser bare slektstreet og dokumentene på dette nettstedet. Generell bakgrunnskunnskap (historie, arkiver, språkene i gamle kilder) kommer fra modellens egen kunnskap og merkes for seg. Den har ikke tilgang til internett.',
  },
  nn: {
    model: 'Modell: {model}.',
    text: 'Assistenten ser berre slektstreet og dokumenta på denne nettstaden. Generell bakgrunnskunnskap (historie, arkiv, språka i gamle kjelder) kjem frå modellen sin eigen kunnskap og blir merkt for seg. Han har ikkje tilgang til internett.',
  },
  nl: {
    model: 'Model: {model}.',
    text: 'De assistent ziet alleen de stamboom en de documenten op deze site. Algemene achtergrondinformatie (geschiedenis, archieven, de talen van oude bronnen) komt uit de eigen kennis van het model en wordt apart aangegeven. De assistent heeft geen toegang tot internet.',
  },
  pl: {
    model: 'Model: {model}.',
    text: 'Asystent widzi tylko drzewo genealogiczne i dokumenty z tej strony. Informacje ogólne (historia, archiwa, języki dawnych dokumentów) podaje z własnej wiedzy modelu i oznacza je osobno. Nie ma dostępu do internetu.',
  },
  pt: {
    model: 'Modelo: {model}.',
    text: 'O assistente vê apenas a árvore genealógica e os documentos deste site. As informações gerais (história, arquivos, línguas dos registos antigos) vêm do conhecimento próprio do modelo e são assinaladas à parte. Não tem acesso à internet.',
  },
  pt_br: {
    model: 'Modelo: {model}.',
    text: 'O assistente vê apenas a árvore genealógica e os documentos deste site. As informações gerais (história, arquivos, idiomas dos registros antigos) vêm do conhecimento próprio do modelo e são indicadas separadamente. Ele não tem acesso à internet.',
  },
  ro: {
    model: 'Model: {model}.',
    text: 'Asistentul vede doar arborele genealogic și documentele de pe acest site. Informațiile generale (istorie, arhive, limbile documentelor vechi) provin din cunoștințele proprii ale modelului și sunt marcate separat. Nu are acces la internet.',
  },
  ru: {
    model: 'Модель: {model}.',
    text: 'Ассистент видит только семейное древо и документы этого сайта. Общую справку (история, архивы, языки старых документов) он даёт из собственных знаний модели и отмечает её отдельно. Доступа к интернету у него нет.',
  },
  sk: {
    model: 'Model: {model}.',
    text: 'Asistent vidí len rodokmeň a dokumenty na tejto stránke. Všeobecné informácie (história, archívy, jazyky starých záznamov) čerpá z vlastných vedomostí modelu a označuje ich osobitne. Nemá prístup na internet.',
  },
  sl: {
    model: 'Model: {model}.',
    text: 'Pomočnik vidi samo družinsko drevo in dokumente na tej strani. Splošne informacije (zgodovina, arhivi, jeziki starih zapisov) daje iz lastnega znanja modela in jih označi posebej. Nima dostopa do interneta.',
  },
  sq: {
    model: 'Modeli: {model}.',
    text: 'Asistenti sheh vetëm pemën familjare dhe dokumentet e këtij faqeje. Informacionin e përgjithshëm (histori, arkiva, gjuhët e dokumenteve të vjetra) e jep nga njohuritë e vetë modelit dhe e shënon veçmas. Nuk ka qasje në internet.',
  },
  sr: {
    model: 'Модел: {model}.',
    text: 'Асистент види само породично стабло и документе овог сајта. Опште информације (историја, архиви, језици старих записа) даје из сопственог знања модела и означава их засебно. Нема приступ интернету.',
  },
  sv: {
    model: 'Modell: {model}.',
    text: 'Assistenten ser bara släktträdet och dokumenten på den här webbplatsen. Allmän bakgrund (historia, arkiv, språken i gamla källor) kommer från modellens egen kunskap och markeras separat. Den har ingen internetåtkomst.',
  },
  ta: {
    model: 'மாதிரி: {model}.',
    text: 'உதவியாளர் இந்தத் தளத்தின் குடும்ப மரத்தையும் ஆவணங்களையும் மட்டுமே பார்க்கிறது. பொதுத் தகவல்களை (வரலாறு, காப்பகங்கள், பழைய பதிவுகளின் மொழிகள்) மாதிரியின் சொந்த அறிவிலிருந்து தந்து தனியாகக் குறிக்கிறது. அதற்கு இணைய அணுகல் இல்லை.',
  },
  tr: {
    model: 'Model: {model}.',
    text: 'Asistan yalnızca aile ağacını ve bu sitedeki belgeleri görür. Genel bilgileri (tarih, arşivler, eski kayıtların dilleri) modelin kendi bilgisinden verir ve ayrıca belirtir. İnternet erişimi yoktur.',
  },
  uk: {
    model: 'Модель: {model}.',
    text: 'Асистент бачить лише родинне дерево та документи цього сайту. Загальну довідку (історія, архіви, мови старих документів) він дає з власних знань моделі й позначає її окремо. Доступу до інтернету в нього немає.',
  },
  vi: {
    model: 'Mô hình: {model}.',
    text: 'Trợ lý chỉ thấy cây gia phả và tài liệu trên trang này. Thông tin chung (lịch sử, lưu trữ, ngôn ngữ của các văn bản cũ) lấy từ kiến thức riêng của mô hình và được đánh dấu riêng. Trợ lý không truy cập được Internet.',
  },
  zh: {
    model: '模型：{model}。',
    text: '助手只能看到本网站的家谱和文档。一般性信息（历史、档案馆、旧记录的语言）来自模型自身的知识，并会单独标注。它无法访问互联网。',
  },
  zh_tw: {
    model: '模型：{model}。',
    text: '助理只能看到本網站的家譜和文件。一般性資訊（歷史、檔案館、舊紀錄的語言）來自模型本身的知識，並會另外標註。它無法存取網際網路。',
  },
  zh_hk: {
    model: '模型：{model}。',
    text: '助理只能看到本網站的家譜和文件。一般性資訊（歷史、檔案館、舊紀錄的語言）來自模型本身的知識，並會另外標註。它無法存取網際網路。',
  },
}

// The name to show for a model setting such as "anthropic:claude-sonnet-5-5"
// ("Claude Sonnet 5.5"); other models are shown as set, without a provider prefix
export function modelDisplayName(model) {
  const name = String(model ?? '')
    .trim()
    .replace(/^[a-z][a-z-]*:/, '')
  if (!/^claude-/.test(name)) {
    return name
  }
  const parts = name.split('-').filter(part => !/^\d{8}$/.test(part))
  const words = parts.filter(part => !/^\d+$/.test(part))
  const version = parts.filter(part => /^\d+$/.test(part)).join('.')
  return [
    ...words.map(word => word.charAt(0).toUpperCase() + word.slice(1)),
    version,
  ]
    .filter(Boolean)
    .join(' ')
}

// The notice in the given language ("uk", "pt_BR", "en-GB" …), by its
// regional variant if there is one, else by the language, else English;
// without a model, it leaves the model out
export function chatNotice(lang, model) {
  const code = String(lang ?? '')
    .toLowerCase()
    .replace('-', '_')
  const notice = NOTICES[code] ?? NOTICES[code.split('_')[0]] ?? NOTICES.en
  const name = modelDisplayName(model)
  return [name ? notice.model.replace('{model}', name) : '', notice.text]
    .filter(Boolean)
    .join(' ')
}
