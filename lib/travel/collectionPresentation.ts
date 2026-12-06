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

export const bosAlgoHomeCopy: Record<TravelLocale, readonly [string,string,string,string,string,string,string]> = {
  "fr": [
    "L’intelligence derrière nos prix.",
    "BosAlgo™ : une architecture algorithmique conçue pour détecter, comparer et optimiser les opportunités tarifaires.",
    "Découvrir la technologie BosAlgo™",
    "Détection des fluctuations.",
    "Normalisation et analyse multicritère.",
    "Scoring et hiérarchisation des offres.",
    "Revalidation des tarifs éligibles."
  ],
  "en": [
    "The intelligence behind our prices.",
    "BosAlgo™: an algorithmic architecture designed to detect, compare and optimise pricing opportunities.",
    "Discover BosAlgo™ technology",
    "Rate fluctuation detection.",
    "Normalisation and multi-criteria analysis.",
    "Offer scoring and ranking.",
    "Eligible rate revalidation."
  ],
  "de": [
    "Die Intelligenz hinter unseren Preisen.",
    "BosAlgo™: algorithmische Architektur zur Erkennung, zum Vergleich und zur Optimierung von Tarifchancen.",
    "BosAlgo™-Technologie entdecken",
    "Preisschwankungen erkennen.",
    "Normalisierung und multikriterielle Analyse.",
    "Angebote bewerten und einordnen.",
    "Geeignete Tarife erneut prüfen."
  ],
  "tr": [
    "Fiyatlarımızın arkasındaki zekâ.",
    "BosAlgo™: fiyat fırsatlarını tespit etmek, karşılaştırmak ve optimize etmek için tasarlanmış algoritmik mimari.",
    "BosAlgo™ teknolojisini keşfedin",
    "Fiyat dalgalanmalarını tespit.",
    "Normalizasyon ve çok kriterli analiz.",
    "Teklif puanlama ve sıralama.",
    "Uygun fiyatların yeniden doğrulanması."
  ],
  "es": [
    "La inteligencia detrás de nuestros precios.",
    "BosAlgo™: arquitectura algorítmica diseñada para detectar, comparar y optimizar oportunidades tarifarias.",
    "Descubre la tecnología BosAlgo™",
    "Detección de fluctuaciones.",
    "Normalización y análisis multicriterio.",
    "Puntuación y clasificación de ofertas.",
    "Revalidación de tarifas elegibles."
  ],
  "it": [
    "L’intelligenza dietro i nostri prezzi.",
    "BosAlgo™: architettura algoritmica progettata per rilevare, confrontare e ottimizzare le opportunità tariffarie.",
    "Scopri la tecnologia BosAlgo™",
    "Rilevamento delle variazioni.",
    "Normalizzazione e analisi multicriterio.",
    "Scoring e classificazione delle offerte.",
    "Riconvalida delle tariffe idonee."
  ],
  "pt": [
    "A inteligência por trás dos nossos preços.",
    "BosAlgo™: arquitetura algorítmica concebida para detetar, comparar e otimizar oportunidades tarifárias.",
    "Conheça a tecnologia BosAlgo™",
    "Deteção de flutuações.",
    "Normalização e análise multicritério.",
    "Pontuação e classificação de ofertas.",
    "Revalidação de tarifas elegíveis."
  ],
  "ru": [
    "Интеллект за нашими ценами.",
    "BosAlgo™ — алгоритмическая архитектура для выявления, сравнения и оптимизации тарифных предложений.",
    "Откройте для себя технологию BosAlgo™",
    "Выявление ценовых колебаний.",
    "Нормализация и многокритериальный анализ.",
    "Скоринг и ранжирование предложений.",
    "Повторная проверка тарифов."
  ],
  "ar": [
    "الذكاء وراء أسعارنا.",
    "BosAlgo™ بنية خوارزمية مصممة لاكتشاف الفرص السعرية ومقارنتها وتحسينها.",
    "اكتشف تقنية BosAlgo™",
    "رصد تقلبات الأسعار.",
    "توحيد البيانات والتحليل متعدد المعايير.",
    "تقييم العروض وترتيبها.",
    "إعادة التحقق من الأسعار المؤهلة."
  ],
  "zh": [
    "价格背后的智能。",
    "BosAlgo™：旨在发现、比较和优化价格机会的算法架构。",
    "了解 BosAlgo™ 技术",
    "识别价格波动。",
    "数据标准化与多维分析。",
    "报价评分与排序。",
    "重新核实符合条件的价格。"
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
