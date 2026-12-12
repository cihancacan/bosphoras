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
  "fr": "Une technologie conçue avec un objectif : vous proposer les prix les plus bas du marché.",
  "en": "Technology designed with one objective: to bring you the lowest prices on the market.",
  "de": "Eine Technologie mit einem Ziel: Ihnen die niedrigsten Preise auf dem Markt anzubieten.",
  "tr": "Tek bir hedefle tasarlanan teknoloji: size piyasadaki en düşük fiyatları sunmak.",
  "es": "Una tecnología diseñada con un objetivo: ofrecerte los precios más bajos del mercado.",
  "it": "Una tecnologia progettata con un obiettivo: offrirti i prezzi più bassi del mercato.",
  "pt": "Uma tecnologia concebida com um objetivo: oferecer-lhe os preços mais baixos do mercado.",
  "ru": "Технология, созданная с одной целью: предложить вам самые низкие цены на рынке.",
  "ar": "تقنية مصممة لهدف واحد: أن نقدم لك أقل الأسعار في السوق.",
  "zh": "为一个目标而设计的技术：为您提供市场上的最低价格。"
};

// Exact substring of each existing localized introduction; keep the full sentence for metadata.
export const collectionPriceHighlights: Record<TravelLocale, string> = {
  "fr": "les prix les plus bas du marché",
  "en": "the lowest prices on the market",
  "de": "die niedrigsten Preise auf dem Markt",
  "tr": "piyasadaki en düşük fiyatları",
  "es": "los precios más bajos del mercado",
  "it": "i prezzi più bassi del mercato",
  "pt": "os preços mais baixos do mercado",
  "ru": "самые низкие цены на рынке",
  "ar": "أقل الأسعار في السوق",
  "zh": "市场上的最低价格"
};

export const bosAlgoHomeCopy: Record<TravelLocale, readonly [string,string,string,string,string,string,string]> = {
  "fr": [
    "L’intelligence derrière nos prix.",
    "BosAlgo™ — Une architecture d’intelligence tarifaire conçue pour vous aider à payer moins.",
    "L’intelligence derrière nos prix",
    "Identifier les variations de prix.",
    "Comparer à conditions identiques.",
    "Identifier les tarifs les plus avantageux.",
    "Revalider le prix avant réservation."
  ],
  "en": [
    "The intelligence behind our prices.",
    "BosAlgo™ — A pricing intelligence architecture designed to help you pay less.",
    "The intelligence behind our prices",
    "Identify price changes.",
    "Compare like-for-like conditions.",
    "Identify the most attractive rates.",
    "Revalidate the price before booking."
  ],
  "de": [
    "Die Intelligenz hinter unseren Preisen.",
    "BosAlgo™ — Eine Architektur für Preisintelligenz, damit Sie weniger bezahlen.",
    "Die Intelligenz hinter unseren Preisen",
    "Preisänderungen erkennen.",
    "Gleiche Bedingungen vergleichen.",
    "Die attraktivsten Tarife ermitteln.",
    "Den Preis vor der Buchung erneut prüfen."
  ],
  "tr": [
    "Fiyatlarımızın arkasındaki zekâ.",
    "BosAlgo™ — Daha az ödemenize yardımcı olmak için tasarlanan fiyat zekâsı mimarisi.",
    "Fiyatlarımızın arkasındaki zekâ",
    "Fiyat değişikliklerini tespit edin.",
    "Aynı koşulları karşılaştırın.",
    "En avantajlı fiyatları belirleyin.",
    "Rezervasyon öncesi fiyatı doğrulayın."
  ],
  "es": [
    "La inteligencia detrás de nuestros precios.",
    "BosAlgo™ — Una arquitectura de inteligencia tarifaria diseñada para ayudarte a pagar menos.",
    "La inteligencia detrás de nuestros precios",
    "Identificar las variaciones de precios.",
    "Comparar condiciones equivalentes.",
    "Identificar las tarifas más atractivas.",
    "Revalidar el precio antes de reservar."
  ],
  "it": [
    "L’intelligenza dietro i nostri prezzi.",
    "BosAlgo™ — Un’architettura di intelligenza tariffaria pensata per aiutarti a pagare meno.",
    "L’intelligenza dietro i nostri prezzi",
    "Identificare le variazioni di prezzo.",
    "Confrontare condizioni equivalenti.",
    "Individuare le tariffe più vantaggiose.",
    "Verificare il prezzo prima della prenotazione."
  ],
  "pt": [
    "A inteligência por trás dos nossos preços.",
    "BosAlgo™ — Uma arquitetura de inteligência tarifária concebida para ajudar você a pagar menos.",
    "A inteligência por trás dos nossos preços",
    "Identificar variações de preço.",
    "Comparar condições equivalentes.",
    "Identificar as tarifas mais vantajosas.",
    "Revalidar o preço antes da reserva."
  ],
  "ru": [
    "Интеллект за нашими ценами.",
    "BosAlgo™ — Архитектура интеллектуального анализа тарифов, созданная, чтобы помочь вам платить меньше.",
    "Интеллект за нашими ценами",
    "Выявлять изменения цен.",
    "Сравнивать одинаковые условия.",
    "Находить самые выгодные тарифы.",
    "Проверять цену перед бронированием."
  ],
  "ar": [
    "الذكاء وراء أسعارنا.",
    "BosAlgo™ — بنية ذكية للتسعير صُممت لمساعدتك على دفع أقل.",
    "الذكاء وراء أسعارنا",
    "رصد تغيرات الأسعار.",
    "مقارنة الشروط المتكافئة.",
    "تحديد الأسعار الأكثر جاذبية.",
    "إعادة التحقق من السعر قبل الحجز."
  ],
  "zh": [
    "价格背后的智能.",
    "BosAlgo™ — 旨在帮助您减少旅行支出的智能定价架构。",
    "价格背后的智能",
    "识别价格变化。",
    "比较相同条件的报价。",
    "识别最具吸引力的价格。",
    "预订前重新核实价格。"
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
