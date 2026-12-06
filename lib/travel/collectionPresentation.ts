import type { TravelLocale } from './i18n';

export const collectionReleased = process.env.NEXT_PUBLIC_VERCEL_ENV === 'production';
export const collectionBookingEnabled = process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview' || collectionReleased;

// Keep the existing partner integrations available for future activation.
export const additionalBookingServicesPaused = collectionBookingEnabled;

export const travelCollectionTitleLines: Record<TravelLocale, readonly [string, string]> = {
  "fr": [
    "Voyagez plus intelligemment.",
    "Payez moins."
  ],
  "en": [
    "Travel smarter.",
    "Pay less."
  ],
  "de": [
    "Clever reisen.",
    "Weniger zahlen."
  ],
  "tr": [
    "Daha akıllı seyahat edin.",
    "Daha az ödeyin."
  ],
  "es": [
    "Viaja de forma inteligente.",
    "Paga menos."
  ],
  "it": [
    "Viaggia in modo intelligente.",
    "Paga meno."
  ],
  "pt": [
    "Viaje com inteligência.",
    "Pague menos."
  ],
  "ru": [
    "Путешествуйте умнее.",
    "Платите меньше."
  ],
  "ar": [
    "سافر بذكاء.",
    "ادفع أقل."
  ],
  "zh": [
    "更聪明地旅行。",
    "支付更少。"
  ]
};

export const travelCollectionTitles = Object.fromEntries(Object.entries(travelCollectionTitleLines).map(([locale, parts])=>[locale,parts.join(' ')])) as Record<TravelLocale,string>;

export const collectionIntroductions: Record<TravelLocale, string> = {
  "fr": "Des hôtels et des vols à des tarifs compétitifs. Comparez par vous-même.",
  "en": "Hotels and flights at competitive rates. Compare for yourself.",
  "de": "Hotels und Flüge zu wettbewerbsfähigen Preisen. Vergleichen Sie selbst.",
  "tr": "Rekabetçi fiyatlarla oteller ve uçuşlar. Kendiniz karşılaştırın.",
  "es": "Hoteles y vuelos a tarifas competitivas. Compara por ti mismo.",
  "it": "Hotel e voli a tariffe competitive. Confronta tu stesso.",
  "pt": "Hotéis e voos com tarifas competitivas. Compare você mesmo.",
  "ru": "Отели и авиабилеты по конкурентным ценам. Сравните сами.",
  "ar": "فنادق ورحلات جوية بأسعار تنافسية. قارن بنفسك.",
  "zh": "酒店和航班，价格更具竞争力。亲自比较。"
};

export const bosAlgoHomeCopy: Record<TravelLocale, readonly [string,string,string,string,string,string,string]> = {
  "fr": [
    "L’intelligence derrière nos prix.",
    "Nous développons BosAlgo™ pour identifier les meilleures opportunités tarifaires à conditions comparables.",
    "Découvrir la technologie BosAlgo™",
    "Détecter les opportunités.",
    "Analyser les offres comparables.",
    "Sélectionner les tarifs pertinents.",
    "Valider et sécuriser les tarifs éligibles."
  ],
  "en": [
    "The intelligence behind our prices.",
    "We are developing BosAlgo™ to identify the best rate opportunities on like-for-like terms.",
    "Discover BosAlgo™ technology",
    "Detect opportunities.",
    "Analyse comparable offers.",
    "Surface relevant rates.",
    "Validate and hold eligible rates."
  ],
  "de": [
    "Die Intelligenz hinter unseren Preisen.",
    "Wir entwickeln BosAlgo™, um attraktive Tarife zu vergleichbaren Bedingungen zu erkennen.",
    "BosAlgo™-Technologie entdecken",
    "Chancen erkennen.",
    "Vergleichbare Angebote analysieren.",
    "Passende Tarife auswählen.",
    "Geeignete Tarife prüfen und sichern."
  ],
  "tr": [
    "Fiyatlarımızın arkasındaki zekâ.",
    "BosAlgo™ teknolojisini eşdeğer koşullarda en avantajlı fiyat fırsatlarını belirlemek için geliştiriyoruz.",
    "BosAlgo™ teknolojisini keşfedin",
    "Fırsatları tespit et.",
    "Benzer teklifleri karşılaştır.",
    "Uygun fiyatları öne çıkar.",
    "Uygun fiyatları doğrula ve sabitle."
  ],
  "es": [
    "La inteligencia detrás de nuestros precios.",
    "Desarrollamos BosAlgo™ para identificar las mejores oportunidades tarifarias en condiciones equivalentes.",
    "Descubre la tecnología BosAlgo™",
    "Detectar oportunidades.",
    "Analizar ofertas comparables.",
    "Seleccionar tarifas relevantes.",
    "Validar y asegurar tarifas elegibles."
  ],
  "it": [
    "L’intelligenza dietro i nostri prezzi.",
    "Sviluppiamo BosAlgo™ per individuare le migliori opportunità tariffarie a condizioni equivalenti.",
    "Scopri la tecnologia BosAlgo™",
    "Rilevare opportunità.",
    "Analizzare offerte comparabili.",
    "Selezionare tariffe pertinenti.",
    "Convalidare e bloccare le tariffe idonee."
  ],
  "pt": [
    "A inteligência por trás dos nossos preços.",
    "Estamos desenvolvendo BosAlgo™ para identificar as melhores oportunidades tarifárias em condições equivalentes.",
    "Conheça a tecnologia BosAlgo™",
    "Detectar oportunidades.",
    "Analisar ofertas comparáveis.",
    "Selecionar tarifas relevantes.",
    "Validar e manter tarifas elegíveis."
  ],
  "ru": [
    "Интеллект за нашими ценами.",
    "Мы разрабатываем BosAlgo™ для поиска лучших тарифных предложений при сопоставимых условиях.",
    "Откройте для себя технологию BosAlgo™",
    "Находить выгодные предложения.",
    "Анализировать сопоставимые варианты.",
    "Выбирать подходящие тарифы.",
    "Проверять и фиксировать доступные тарифы."
  ],
  "ar": [
    "الذكاء وراء أسعارنا.",
    "نعمل على تطوير BosAlgo™ لتحديد أفضل الفرص السعرية ضمن شروط متكافئة.",
    "اكتشف تقنية BosAlgo™",
    "اكتشاف الفرص.",
    "تحليل العروض المتكافئة.",
    "اختيار الأسعار المناسبة.",
    "التحقق من الأسعار المؤهلة وتثبيتها."
  ],
  "zh": [
    "价格背后的智能。",
    "我们正在开发 BosAlgo™，旨在同等条件下发现更优的价格机会。",
    "了解 BosAlgo™ 技术",
    "发现价格机会。",
    "分析可比报价。",
    "筛选合适价格。",
    "核实并暂时锁定符合条件的价格。"
  ]
};

export const hotelBookingLabels: Record<TravelLocale, string> = {
  fr: 'Hôtels', en: 'Hotels', de: 'Hotels', tr: 'Oteller', es: 'Hoteles',
  it: 'Hotel', pt: 'Hotéis', ru: 'Отели', ar: 'الفنادق', zh: '酒店',
};

export const privateTravelLabels: Record<TravelLocale, string> = {
  fr: 'Voyages privés', en: 'Private travel', de: 'Privatreisen', tr: 'Özel seyahatler',
  es: 'Viajes privados', it: 'Viaggi privati', pt: 'Viagens privadas',
  ru: 'Частные путешествия', ar: 'السفر الخاص', zh: '私人旅行',
};

const destinationAirports: Readonly<Partial<Record<string, string>>> = {
  istanbul: 'IST', bodrum: 'BJV', antalya: 'AYT', paris: 'PAR', dubai: 'DXB', bali: 'DPS',
  'new-york': 'JFK', miami: 'MIA', 'los-angeles': 'LAX', 'saint-barthelemy': 'SBH',
  mykonos: 'JMK', ibiza: 'IBZ', tivat: 'TIV', aspen: 'ASE', 'jackson-hole': 'JAC',
  nantucket: 'ACK', 'turks-and-caicos': 'PLS', maldives: 'MLE', 'los-cabos': 'SJD',
  phuket: 'HKT', 'koh-samui': 'USM', krabi: 'KBV', bangkok: 'BKK', 'chiang-mai': 'CNX',
  sumba: 'WGP', palawan: 'PPS', tokyo: 'HND', 'da-nang': 'DAD', 'phu-quoc': 'PQC',
  singapore: 'SIN', sentosa: 'SIN', udaipur: 'UDR', jaipur: 'JAI', paro: 'PBH',
  'siem-reap': 'SAI', 'luang-prabang': 'LPQ', langkawi: 'LGK',
};

export const bookingCollectionPaths: Record<TravelLocale, string> = {
  "fr": "/voyages",
  "en": "/en/trips",
  "de": "/de/reisen",
  "tr": "/tr/seyahat",
  "es": "/es/viajes",
  "it": "/it/viaggi",
  "pt": "/pt/viagens",
  "ru": "/ru/puteshestviya",
  "ar": "/ar/rihlat",
  "zh": "/zh/trips"
};

export function bookingCollectionPath(locale: TravelLocale): string {
  return bookingCollectionPaths[locale];
}

export function destinationFlightHref(locale: TravelLocale, destinationSlug: string): string {
  const airport = destinationAirports[destinationSlug];
  const params = new URLSearchParams({ service: 'flights' });
  if (airport) params.set('arrival', airport);
  return bookingCollectionPath(locale) + '?' + params;
}
