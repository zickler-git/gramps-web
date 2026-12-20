// The contact section of the home page: whom to write to with questions.
// The name and e-mail come from the frontend config (`contact` in config.js,
// written by the server), so they are not part of the code. The texts are
// kept here in the languages of the interface; regional variants fall back to
// their language (de_AT to de), others to English.

const TEXTS = {
  ar: {
    title: 'هل تحتاج إلى مساعدة؟',
    text: 'إذا كانت لديك أسئلة أو احتجت إلى مساعدة، فاكتب إلى مسؤول الموقع:',
  },
  ba: {
    title: 'Ярҙам кәрәкме?',
    text: 'Һорауҙарығыҙ булһа йәки ярҙам кәрәк булһа, сайт хакимына яҙығыҙ:',
  },
  bg: {
    title: 'Нужда от помощ?',
    text: 'Ако имате въпроси или нужда от помощ, пишете на администратора на сайта:',
  },
  br: {
    title: 'Ezhomm skoazell?',
    text: "Ma 'peus goulennoù pe ezhomm skoazell, skrivit da verour al lec'hienn:",
  },
  ca: {
    title: 'Necessiteu ajuda?',
    text: "Si teniu preguntes o necessiteu ajuda, escriviu a l'administrador del lloc:",
  },
  cs: {
    title: 'Potřebujete pomoc?',
    text: 'Máte-li otázky nebo potřebujete pomoc, napište správci webu:',
  },
  da: {
    title: 'Brug for hjælp?',
    text: 'Har du spørgsmål eller brug for hjælp, så skriv til webstedets administrator:',
  },
  de: {
    title: 'Brauchen Sie Hilfe?',
    text: 'Bei Fragen oder wenn Sie Hilfe brauchen, schreiben Sie dem Administrator der Website:',
  },
  el: {
    title: 'Χρειάζεστε βοήθεια;',
    text: 'Αν έχετε ερωτήσεις ή χρειάζεστε βοήθεια, γράψτε στον διαχειριστή του ιστότοπου:',
  },
  en: {
    title: 'Need help?',
    text: 'If you have questions or need help, write to the site administrator:',
  },
  eo: {
    title: 'Ĉu vi bezonas helpon?',
    text: 'Se vi havas demandojn aŭ bezonas helpon, skribu al la administranto de la retejo:',
  },
  es: {
    title: '¿Necesita ayuda?',
    text: 'Si tiene preguntas o necesita ayuda, escriba al administrador del sitio:',
  },
  fi: {
    title: 'Tarvitsetko apua?',
    text: 'Jos sinulla on kysyttävää tai tarvitset apua, kirjoita sivuston ylläpitäjälle:',
  },
  fr: {
    title: "Besoin d'aide ?",
    text: "Pour toute question ou si vous avez besoin d'aide, écrivez à l'administrateur du site :",
  },
  ga: {
    title: 'Cabhair uait?',
    text: 'Má tá ceisteanna agat nó má tá cabhair uait, scríobh chuig riarthóir an tsuímh:',
  },
  he: {
    title: 'צריכים עזרה?',
    text: 'אם יש לכם שאלות או שאתם צריכים עזרה, כתבו למנהל האתר:',
  },
  hr: {
    title: 'Trebate pomoć?',
    text: 'Ako imate pitanja ili trebate pomoć, pišite administratoru stranice:',
  },
  hu: {
    title: 'Segítségre van szüksége?',
    text: 'Ha kérdése van, vagy segítségre van szüksége, írjon az oldal adminisztrátorának:',
  },
  id: {
    title: 'Butuh bantuan?',
    text: 'Jika Anda punya pertanyaan atau butuh bantuan, tulislah kepada administrator situs:',
  },
  is: {
    title: 'Þarftu aðstoð?',
    text: 'Ef þú hefur spurningar eða þarft aðstoð, skrifaðu stjórnanda síðunnar:',
  },
  it: {
    title: 'Serve aiuto?',
    text: "Se hai domande o ti serve aiuto, scrivi all'amministratore del sito:",
  },
  ja: {
    title: 'お困りですか？',
    text: 'ご質問やお困りのことがあれば、サイト管理者までご連絡ください：',
  },
  ko: {
    title: '도움이 필요하신가요?',
    text: '질문이 있거나 도움이 필요하면 사이트 관리자에게 연락하세요:',
  },
  lt: {
    title: 'Reikia pagalbos?',
    text: 'Jei turite klausimų ar reikia pagalbos, rašykite svetainės administratoriui:',
  },
  lv: {
    title: 'Nepieciešama palīdzība?',
    text: 'Ja jums ir jautājumi vai nepieciešama palīdzība, rakstiet vietnes administratoram:',
  },
  mk: {
    title: 'Ви треба помош?',
    text: 'Ако имате прашања или ви треба помош, пишете му на администраторот на страницата:',
  },
  nb: {
    title: 'Trenger du hjelp?',
    text: 'Har du spørsmål eller trenger hjelp, kan du skrive til administratoren av nettstedet:',
  },
  nn: {
    title: 'Treng du hjelp?',
    text: 'Har du spørsmål eller treng hjelp, kan du skrive til administratoren av nettstaden:',
  },
  nl: {
    title: 'Hulp nodig?',
    text: 'Heeft u vragen of hulp nodig, schrijf dan naar de beheerder van de site:',
  },
  pl: {
    title: 'Potrzebujesz pomocy?',
    text: 'Jeśli masz pytania lub potrzebujesz pomocy, napisz do administratora strony:',
  },
  pt: {
    title: 'Precisa de ajuda?',
    text: 'Se tiver dúvidas ou precisar de ajuda, escreva ao administrador do site:',
  },
  pt_br: {
    title: 'Precisa de ajuda?',
    text: 'Se tiver dúvidas ou precisar de ajuda, escreva para o administrador do site:',
  },
  ro: {
    title: 'Aveți nevoie de ajutor?',
    text: 'Dacă aveți întrebări sau aveți nevoie de ajutor, scrieți administratorului site-ului:',
  },
  ru: {
    title: 'Нужна помощь?',
    text: 'Если у вас есть вопросы или нужна помощь, напишите администратору сайта:',
  },
  sk: {
    title: 'Potrebujete pomoc?',
    text: 'Ak máte otázky alebo potrebujete pomoc, napíšte správcovi stránky:',
  },
  sl: {
    title: 'Potrebujete pomoč?',
    text: 'Če imate vprašanja ali potrebujete pomoč, pišite skrbniku strani:',
  },
  sq: {
    title: 'Keni nevojë për ndihmë?',
    text: 'Nëse keni pyetje ose keni nevojë për ndihmë, i shkruani administratorit të faqes:',
  },
  sr: {
    title: 'Треба вам помоћ?',
    text: 'Ако имате питања или вам треба помоћ, пишите администратору сајта:',
  },
  sv: {
    title: 'Behöver du hjälp?',
    text: 'Har du frågor eller behöver hjälp, skriv till webbplatsens administratör:',
  },
  ta: {
    title: 'உதவி தேவையா?',
    text: 'கேள்விகள் இருந்தாலோ உதவி தேவைப்பட்டாலோ, தள நிர்வாகிக்கு எழுதுங்கள்:',
  },
  tr: {
    title: 'Yardıma mı ihtiyacınız var?',
    text: 'Sorularınız varsa veya yardıma ihtiyacınız olursa site yöneticisine yazın:',
  },
  uk: {
    title: 'Потрібна допомога?',
    text: 'Якщо у вас виникли питання або потрібна допомога, напишіть адміністратору сайту:',
  },
  vi: {
    title: 'Cần trợ giúp?',
    text: 'Nếu bạn có câu hỏi hoặc cần trợ giúp, hãy viết cho quản trị viên trang:',
  },
  zh: {
    title: '需要帮助？',
    text: '如有疑问或需要帮助，请联系网站管理员：',
  },
  zh_tw: {
    title: '需要協助？',
    text: '如有疑問或需要協助，請聯絡網站管理員：',
  },
  zh_hk: {
    title: '需要協助？',
    text: '如有疑問或需要協助，請聯絡網站管理員：',
  },
}

// The contact as {name, email} from the frontend config, or null without an
// e-mail address
export function dashboardContact(frontendConfig) {
  const contact = frontendConfig?.contact
  const email = String(contact?.email ?? '').trim()
  if (!/^[^\s@]+@[^\s@]+$/.test(email)) {
    return null
  }
  return {name: String(contact?.name ?? '').trim(), email}
}

// The title and text of the section as {title, text} in the given language
export function dashboardContactTexts(lang) {
  const code = String(lang ?? '')
    .toLowerCase()
    .replace('-', '_')
  return TEXTS[code] ?? TEXTS[code.split('_')[0]] ?? TEXTS.en
}
