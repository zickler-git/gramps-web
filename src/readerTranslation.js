// Machine translations of blog posts for readers: a post without a version
// in the reader's interface language can be translated by the translation
// service (translateUrl in the frontend config, path /post), which adds the
// translation to the post, marked as a machine translation until a person
// reviews it (see blogTranslations.js). The texts are kept here in the
// languages of the interface, as readers of any language see them; regional
// variants fall back to their language.

const TEXTS = {
  ar: {
    translate: 'ترجمة هذا المقال',
    translating: 'جارٍ الترجمة…',
    notice: 'ترجمة آلية لم يراجعها الكاتب.',
    showOriginal: 'عرض الأصل',
    failed: 'تعذّرت الترجمة. حاول لاحقًا.',
    translateNote: 'ترجمة هذه الملاحظة',
    showTranslation: 'عرض الترجمة',
  },
  ba: {
    translate: 'Был яҙманы тәржемә итергә',
    translating: 'Тәржемә ителә…',
    notice: 'Машина тәржемәһе, автор тикшермәгән.',
    showOriginal: 'Төп нөсхәне күрһәтергә',
    failed: 'Тәржемә итеп булманы. Һуңыраҡ ҡабатлағыҙ.',
    translateNote: 'Был яҙманы тәржемә итергә',
    showTranslation: 'Тәржемәне күрһәтергә',
  },
  bg: {
    translate: 'Преведи тази статия',
    translating: 'Превежда се…',
    notice: 'Машинен превод, непрегледан от автора.',
    showOriginal: 'Покажи оригинала',
    failed: 'Преводът не успя. Опитайте по-късно.',
    translateNote: 'Преведи тази бележка',
    showTranslation: 'Покажи превода',
  },
  br: {
    translate: 'Treiñ ar pennad-mañ',
    translating: 'O treiñ…',
    notice: "Troidigezh emgefre, n'eo ket bet adlennet gant an aozer.",
    showOriginal: 'Diskouez an orin',
    failed: "N'eus ket bet gallet treiñ. Klaskit diwezhatoc'h.",
    translateNote: 'Treiñ an notenn-mañ',
    showTranslation: 'Diskouez an droidigezh',
  },
  ca: {
    translate: 'Tradueix aquest article',
    translating: 'Traduint…',
    notice: "Traducció automàtica, no revisada per l'autor.",
    showOriginal: "Mostra l'original",
    failed: "No s'ha pogut traduir. Torneu-ho a provar més tard.",
    translateNote: 'Tradueix aquesta nota',
    showTranslation: 'Mostra la traducció',
  },
  cs: {
    translate: 'Přeložit tento článek',
    translating: 'Překládá se…',
    notice: 'Strojový překlad, autor jej nekontroloval.',
    showOriginal: 'Zobrazit originál',
    failed: 'Překlad se nezdařil. Zkuste to později.',
    translateNote: 'Přeložit tuto poznámku',
    showTranslation: 'Zobrazit překlad',
  },
  da: {
    translate: 'Oversæt dette indlæg',
    translating: 'Oversætter…',
    notice: 'Maskinoversættelse, ikke gennemgået af forfatteren.',
    showOriginal: 'Vis originalen',
    failed: 'Oversættelsen mislykkedes. Prøv igen senere.',
    translateNote: 'Oversæt denne note',
    showTranslation: 'Vis oversættelsen',
  },
  de: {
    translate: 'Diesen Beitrag übersetzen',
    translating: 'Wird übersetzt…',
    notice: 'Maschinelle Übersetzung, vom Autor nicht geprüft.',
    showOriginal: 'Original anzeigen',
    failed: 'Übersetzung fehlgeschlagen. Bitte später erneut versuchen.',
    translateNote: 'Diese Notiz übersetzen',
    showTranslation: 'Übersetzung anzeigen',
  },
  el: {
    translate: 'Μετάφραση αυτής της ανάρτησης',
    translating: 'Μετάφραση…',
    notice: 'Αυτόματη μετάφραση, χωρίς έλεγχο από τον συγγραφέα.',
    showOriginal: 'Εμφάνιση πρωτοτύπου',
    failed: 'Η μετάφραση απέτυχε. Δοκιμάστε αργότερα.',
    translateNote: 'Μετάφραση αυτής της σημείωσης',
    showTranslation: 'Εμφάνιση μετάφρασης',
  },
  en: {
    translate: 'Translate this post',
    translating: 'Translating…',
    notice: 'Machine translation, not reviewed by the author.',
    showOriginal: 'Show original',
    failed: 'Translation failed. Please try again later.',
    translateNote: 'Translate this note',
    showTranslation: 'Show translation',
  },
  eo: {
    translate: 'Traduki ĉi tiun afiŝon',
    translating: 'Tradukante…',
    notice: 'Maŝina traduko, ne kontrolita de la aŭtoro.',
    showOriginal: 'Montri la originalon',
    failed: 'La traduko malsukcesis. Provu poste.',
    translateNote: 'Traduki ĉi tiun noton',
    showTranslation: 'Montri la tradukon',
  },
  es: {
    translate: 'Traducir esta entrada',
    translating: 'Traduciendo…',
    notice: 'Traducción automática, no revisada por el autor.',
    showOriginal: 'Ver el original',
    failed: 'No se pudo traducir. Inténtelo más tarde.',
    translateNote: 'Traducir esta nota',
    showTranslation: 'Mostrar la traducción',
  },
  fi: {
    translate: 'Käännä tämä kirjoitus',
    translating: 'Käännetään…',
    notice: 'Konekäännös, kirjoittaja ei ole tarkistanut.',
    showOriginal: 'Näytä alkuperäinen',
    failed: 'Käännös epäonnistui. Yritä myöhemmin uudelleen.',
    translateNote: 'Käännä tämä muistiinpano',
    showTranslation: 'Näytä käännös',
  },
  fr: {
    translate: 'Traduire cet article',
    translating: 'Traduction…',
    notice: "Traduction automatique, non relue par l'auteur.",
    showOriginal: "Afficher l'original",
    failed: 'La traduction a échoué. Réessayez plus tard.',
    translateNote: 'Traduire cette note',
    showTranslation: 'Afficher la traduction',
  },
  ga: {
    translate: 'Aistrigh an post seo',
    translating: 'Á aistriú…',
    notice: 'Meaisínaistriúchán, níor athbhreithnigh an t-údar é.',
    showOriginal: 'Taispeáin an bunleagan',
    failed: 'Theip ar an aistriúchán. Bain triail eile as ar ball.',
    translateNote: 'Aistrigh an nóta seo',
    showTranslation: 'Taispeáin an t-aistriúchán',
  },
  he: {
    translate: 'תרגום הפוסט',
    translating: 'מתרגם…',
    notice: 'תרגום מכונה, לא נבדק על ידי הכותב.',
    showOriginal: 'הצגת המקור',
    failed: 'התרגום נכשל. נסו שוב מאוחר יותר.',
    translateNote: 'תרגום הערה זו',
    showTranslation: 'הצגת התרגום',
  },
  hr: {
    translate: 'Prevedi ovu objavu',
    translating: 'Prevodi se…',
    notice: 'Strojni prijevod, autor ga nije pregledao.',
    showOriginal: 'Prikaži izvornik',
    failed: 'Prijevod nije uspio. Pokušajte kasnije.',
    translateNote: 'Prevedi ovu bilješku',
    showTranslation: 'Prikaži prijevod',
  },
  hu: {
    translate: 'A bejegyzés lefordítása',
    translating: 'Fordítás…',
    notice: 'Gépi fordítás, a szerző nem ellenőrizte.',
    showOriginal: 'Eredeti megjelenítése',
    failed: 'A fordítás nem sikerült. Próbálja később.',
    translateNote: 'Jegyzet lefordítása',
    showTranslation: 'Fordítás megjelenítése',
  },
  id: {
    translate: 'Terjemahkan tulisan ini',
    translating: 'Menerjemahkan…',
    notice: 'Terjemahan mesin, belum diperiksa penulis.',
    showOriginal: 'Tampilkan aslinya',
    failed: 'Terjemahan gagal. Coba lagi nanti.',
    translateNote: 'Terjemahkan catatan ini',
    showTranslation: 'Tampilkan terjemahan',
  },
  is: {
    translate: 'Þýða þessa færslu',
    translating: 'Þýðir…',
    notice: 'Vélþýðing, höfundur hefur ekki farið yfir hana.',
    showOriginal: 'Sýna frumtextann',
    failed: 'Þýðing mistókst. Reyndu aftur síðar.',
    translateNote: 'Þýða þessa athugasemd',
    showTranslation: 'Sýna þýðingu',
  },
  it: {
    translate: 'Traduci questo articolo',
    translating: 'Traduzione in corso…',
    notice: "Traduzione automatica, non rivista dall'autore.",
    showOriginal: "Mostra l'originale",
    failed: 'Traduzione non riuscita. Riprova più tardi.',
    translateNote: 'Traduci questa nota',
    showTranslation: 'Mostra la traduzione',
  },
  ja: {
    translate: 'この記事を翻訳',
    translating: '翻訳中…',
    notice: '機械翻訳です。著者は確認していません。',
    showOriginal: '原文を表示',
    failed: '翻訳できませんでした。後でもう一度お試しください。',
    translateNote: 'このメモを翻訳',
    showTranslation: '翻訳を表示',
  },
  ko: {
    translate: '이 글 번역하기',
    translating: '번역 중…',
    notice: '기계 번역이며 작성자가 검토하지 않았습니다.',
    showOriginal: '원문 보기',
    failed: '번역하지 못했습니다. 나중에 다시 시도하세요.',
    translateNote: '이 메모 번역',
    showTranslation: '번역 보기',
  },
  lt: {
    translate: 'Išversti šį įrašą',
    translating: 'Verčiama…',
    notice: 'Mašininis vertimas, autorius jo netikrino.',
    showOriginal: 'Rodyti originalą',
    failed: 'Išversti nepavyko. Bandykite vėliau.',
    translateNote: 'Išversti šią pastabą',
    showTranslation: 'Rodyti vertimą',
  },
  lv: {
    translate: 'Tulkot šo ierakstu',
    translating: 'Tulko…',
    notice: 'Mašīntulkojums, autors to nav pārskatījis.',
    showOriginal: 'Rādīt oriģinālu',
    failed: 'Tulkot neizdevās. Mēģiniet vēlāk.',
    translateNote: 'Tulkot šo piezīmi',
    showTranslation: 'Rādīt tulkojumu',
  },
  mk: {
    translate: 'Преведи ја објавата',
    translating: 'Се преведува…',
    notice: 'Машински превод, авторот не го прегледал.',
    showOriginal: 'Прикажи го оригиналот',
    failed: 'Преводот не успеа. Обидете се подоцна.',
    translateNote: 'Преведи ја белешкава',
    showTranslation: 'Прикажи го преводот',
  },
  nb: {
    translate: 'Oversett dette innlegget',
    translating: 'Oversetter…',
    notice: 'Maskinoversettelse, ikke gjennomgått av forfatteren.',
    showOriginal: 'Vis originalen',
    failed: 'Oversettelsen mislyktes. Prøv igjen senere.',
    translateNote: 'Oversett dette notatet',
    showTranslation: 'Vis oversettelsen',
  },
  nn: {
    translate: 'Omset dette innlegget',
    translating: 'Omset…',
    notice: 'Maskinomsetjing, ikkje gjennomgått av forfattaren.',
    showOriginal: 'Vis originalen',
    failed: 'Omsetjinga mislukkast. Prøv igjen seinare.',
    translateNote: 'Omset dette notatet',
    showTranslation: 'Vis omsetjinga',
  },
  nl: {
    translate: 'Dit bericht vertalen',
    translating: 'Bezig met vertalen…',
    notice: 'Machinevertaling, niet nagekeken door de auteur.',
    showOriginal: 'Origineel tonen',
    failed: 'Vertalen is mislukt. Probeer het later opnieuw.',
    translateNote: 'Deze notitie vertalen',
    showTranslation: 'Vertaling tonen',
  },
  pl: {
    translate: 'Przetłumacz ten wpis',
    translating: 'Tłumaczenie…',
    notice: 'Tłumaczenie maszynowe, niesprawdzone przez autora.',
    showOriginal: 'Pokaż oryginał',
    failed: 'Nie udało się przetłumaczyć. Spróbuj później.',
    translateNote: 'Przetłumacz tę notatkę',
    showTranslation: 'Pokaż tłumaczenie',
  },
  pt: {
    translate: 'Traduzir esta publicação',
    translating: 'A traduzir…',
    notice: 'Tradução automática, não revista pelo autor.',
    showOriginal: 'Ver o original',
    failed: 'Não foi possível traduzir. Tente mais tarde.',
    translateNote: 'Traduzir esta nota',
    showTranslation: 'Mostrar a tradução',
  },
  pt_br: {
    translate: 'Traduzir esta publicação',
    translating: 'Traduzindo…',
    notice: 'Tradução automática, não revisada pelo autor.',
    showOriginal: 'Ver o original',
    failed: 'Não foi possível traduzir. Tente novamente mais tarde.',
    translateNote: 'Traduzir esta nota',
    showTranslation: 'Mostrar a tradução',
  },
  ro: {
    translate: 'Traduceți această postare',
    translating: 'Se traduce…',
    notice: 'Traducere automată, nerevizuită de autor.',
    showOriginal: 'Afișați originalul',
    failed: 'Traducerea a eșuat. Încercați mai târziu.',
    translateNote: 'Traduceți această notă',
    showTranslation: 'Afișați traducerea',
  },
  ru: {
    translate: 'Перевести эту запись',
    translating: 'Перевожу…',
    notice: 'Машинный перевод, автор его не проверял.',
    showOriginal: 'Показать оригинал',
    failed: 'Не удалось перевести. Попробуйте позже.',
    translateNote: 'Перевести эту заметку',
    showTranslation: 'Показать перевод',
  },
  sk: {
    translate: 'Preložiť tento príspevok',
    translating: 'Prekladá sa…',
    notice: 'Strojový preklad, autor ho neskontroloval.',
    showOriginal: 'Zobraziť originál',
    failed: 'Preklad sa nepodaril. Skúste to neskôr.',
    translateNote: 'Preložiť túto poznámku',
    showTranslation: 'Zobraziť preklad',
  },
  sl: {
    translate: 'Prevedi to objavo',
    translating: 'Prevajanje…',
    notice: 'Strojni prevod, avtor ga ni pregledal.',
    showOriginal: 'Pokaži izvirnik',
    failed: 'Prevod ni uspel. Poskusite pozneje.',
    translateNote: 'Prevedi to opombo',
    showTranslation: 'Prikaži prevod',
  },
  sq: {
    translate: 'Përkthe këtë postim',
    translating: 'Duke përkthyer…',
    notice: 'Përkthim automatik, i pakontrolluar nga autori.',
    showOriginal: 'Shfaq origjinalin',
    failed: 'Përkthimi dështoi. Provoni më vonë.',
    translateNote: 'Përkthe këtë shënim',
    showTranslation: 'Shfaq përkthimin',
  },
  sr: {
    translate: 'Преведи ову објаву',
    translating: 'Превођење…',
    notice: 'Машински превод, аутор га није прегледао.',
    showOriginal: 'Прикажи оригинал',
    failed: 'Превод није успео. Покушајте касније.',
    translateNote: 'Преведи ову белешку',
    showTranslation: 'Прикажи превод',
  },
  sv: {
    translate: 'Översätt det här inlägget',
    translating: 'Översätter…',
    notice: 'Maskinöversättning, inte granskad av författaren.',
    showOriginal: 'Visa originalet',
    failed: 'Översättningen misslyckades. Försök igen senare.',
    translateNote: 'Översätt den här anteckningen',
    showTranslation: 'Visa översättningen',
  },
  ta: {
    translate: 'இந்தப் பதிவை மொழிபெயர்',
    translating: 'மொழிபெயர்க்கிறது…',
    notice: 'இயந்திர மொழிபெயர்ப்பு, ஆசிரியர் சரிபார்க்கவில்லை.',
    showOriginal: 'மூலத்தைக் காட்டு',
    failed: 'மொழிபெயர்க்க முடியவில்லை. பின்னர் முயலவும்.',
    translateNote: 'இந்தக் குறிப்பை மொழிபெயர்',
    showTranslation: 'மொழிபெயர்ப்பைக் காட்டு',
  },
  tr: {
    translate: 'Bu yazıyı çevir',
    translating: 'Çevriliyor…',
    notice: 'Makine çevirisi, yazar tarafından gözden geçirilmedi.',
    showOriginal: 'Orijinali göster',
    failed: 'Çeviri yapılamadı. Daha sonra tekrar deneyin.',
    translateNote: 'Bu notu çevir',
    showTranslation: 'Çeviriyi göster',
  },
  uk: {
    translate: 'Перекласти цей запис',
    translating: 'Перекладаю…',
    notice: 'Машинний переклад, автор його не перевіряв.',
    showOriginal: 'Показати оригінал',
    failed: 'Не вдалося перекласти. Спробуйте пізніше.',
    translateNote: 'Перекласти цю нотатку',
    showTranslation: 'Показати переклад',
  },
  vi: {
    translate: 'Dịch bài viết này',
    translating: 'Đang dịch…',
    notice: 'Bản dịch máy, tác giả chưa xem lại.',
    showOriginal: 'Xem bản gốc',
    failed: 'Không dịch được. Vui lòng thử lại sau.',
    translateNote: 'Dịch ghi chú này',
    showTranslation: 'Hiện bản dịch',
  },
  zh: {
    translate: '翻译这篇文章',
    translating: '正在翻译…',
    notice: '机器翻译，作者未审阅。',
    showOriginal: '显示原文',
    failed: '翻译失败，请稍后再试。',
    translateNote: '翻译此笔记',
    showTranslation: '显示译文',
  },
  zh_tw: {
    translate: '翻譯這篇文章',
    translating: '正在翻譯…',
    notice: '機器翻譯，作者未審閱。',
    showOriginal: '顯示原文',
    failed: '翻譯失敗，請稍後再試。',
    translateNote: '翻譯此筆記',
    showTranslation: '顯示譯文',
  },
  zh_hk: {
    translate: '翻譯這篇文章',
    translating: '正在翻譯…',
    notice: '機器翻譯，作者未審閱。',
    showOriginal: '顯示原文',
    failed: '翻譯失敗，請稍後再試。',
    translateNote: '翻譯此筆記',
    showTranslation: '顯示譯文',
  },
}

// The texts for the reader's language as {translate, translating, notice,
// showOriginal, failed, translateNote, showTranslation}
export function readerTranslationTexts(lang) {
  const code = String(lang ?? '')
    .toLowerCase()
    .replace('-', '_')
  return TEXTS[code] ?? TEXTS[code.split('_')[0]] ?? TEXTS.en
}

const baseLanguage = code => String(code ?? '').split(/[-_]/)[0]

// Whether a reader in the given language may want a machine translation:
// the post has no version in that language or its base language
export function needsMachineTranslation(versions, lang) {
  if (!lang || !versions.length || !versions[0].markdown?.trim()) {
    return false
  }
  return !versions.some(
    v => v.lang && baseLanguage(v.lang) === baseLanguage(lang)
  )
}

// The translation of a post into the language as {lang, title, markdown,
// original: false, machine}: the one the post has, or a machine translation
// made now and added to the post. Throws with the service's message on
// errors.
export async function fetchMachineTranslation(
  appState,
  grampsId,
  lang,
  {targetName = '', sourceName = ''} = {}
) {
  const url = appState?.frontendConfig?.translateUrl
  if (!url) {
    return null
  }
  const token = await appState.refreshTokenIfNeeded()
  const resp = await fetch(`${url.replace(/\/$/, '')}/post`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      grampsId,
      target: lang,
      targetName,
      sourceName,
    }),
  })
  const result = await resp.json().catch(() => ({}))
  if (!resp.ok || typeof result.markdown !== 'string') {
    throw new Error(result.error || resp.statusText)
  }
  return {
    lang,
    title: result.title || '',
    markdown: result.markdown,
    original: false,
    machine: result.machine !== false,
  }
}
