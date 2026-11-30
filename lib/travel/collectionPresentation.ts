import type { TravelLocale } from './i18n';

export const collectionReleased = process.env.NEXT_PUBLIC_VERCEL_ENV === 'production';
export const collectionBookingEnabled = process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview' || collectionReleased;

// Keep the existing partner integrations available for future activation.
export const additionalBookingServicesPaused = collectionBookingEnabled;

export const travelCollectionTitleLines: Record<TravelLocale, readonly [string, string]> = {
  "fr": [
    "Pourquoi payer plus ?",
    "Voyagez au bon prix."
  ],
  "en": [
    "Why pay more?",
    "Travel at the right price."
  ],
  "de": [
    "Warum mehr zahlen?",
    "Reisen zum fairen Preis."
  ],
  "tr": [
    "Neden daha çok ödeyesiniz?",
    "Uygun fiyata seyahat edin."
  ],
  "es": [
    "¿Por qué pagar más?",
    "Viaja al precio justo."
  ],
  "it": [
    "Perché pagare di più?",
    "Viaggia al giusto prezzo."
  ],
  "pt": [
    "Por que pagar mais?",
    "Viaje pelo preço certo."
  ],
  "ru": [
    "Зачем платить больше?",
    "Путешествуйте выгодно."
  ],
  "ar": [
    "لماذا تدفع أكثر؟",
    "سافر بالسعر المناسب."
  ],
  "zh": [
    "何必多花钱？",
    "以合适的价格旅行。"
  ]
};

export const travelCollectionTitles = Object.fromEntries(Object.entries(travelCollectionTitleLines).map(([locale, parts])=>[locale,parts.join(' ')])) as Record<TravelLocale,string>;

export const collectionIntroductions: Record<TravelLocale, string> = {
  "fr": "Vos hôtels et vos vols à des tarifs privilégiés. Comparez par vous-même.",
  "en": "Your hotels and flights at preferred rates. Compare for yourself.",
  "de": "Hotels und Flüge zu Vorteilspreisen. Vergleichen Sie selbst.",
  "tr": "Oteller ve uçuşlar avantajlı fiyatlarla. Kendiniz karşılaştırın.",
  "es": "Tus hoteles y vuelos a tarifas preferentes. Compara por ti mismo.",
  "it": "Hotel e voli a tariffe privilegiate. Confronta tu stesso.",
  "pt": "Seus hotéis e voos com tarifas privilegiadas. Compare você mesmo.",
  "ru": "Отели и авиабилеты по выгодным тарифам. Сравните сами.",
  "ar": "فنادقك ورحلاتك الجوية بأسعار تفضيلية. قارن بنفسك.",
  "zh": "酒店和航班专享优惠价，亲自比较。"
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
