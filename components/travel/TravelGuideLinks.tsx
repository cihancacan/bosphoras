import Link from 'next/link';
import { destinationBySlug } from '@/data/travel/destinations';
import { isTravelGuideIndexable } from '@/data/travel/guideIndexation';
import { getLocalizedGuide } from '@/data/travel/localizedGuides';
import { nativeTravelName } from '@/data/travel/localizedNames';
import { travelHref, type TravelLocale } from '@/lib/travel/i18n';

const featuredDestinations = [
  'miami', 'orlando', 'london', 'rome', 'madrid', 'barcelona',
  'las-vegas', 'cancun', 'hong-kong', 'kuala-lumpur', 'osaka', 'seoul',
];

const copy: Record<TravelLocale, { heading: string; guide: string; hotels: string }> = {
  fr: { heading: 'Guides pour préparer votre séjour', guide: 'Découvrir la destination', hotels: 'Comparer les hôtels' },
  en: { heading: 'Guides to plan your stay', guide: 'Explore the destination', hotels: 'Compare hotels' },
  ru: { heading: 'Путеводители для планирования поездки', guide: 'О направлении', hotels: 'Сравнить отели' },
  ar: { heading: 'أدلة لتخطيط إقامتك', guide: 'اكتشف الوجهة', hotels: 'قارن الفنادق' },
  de: { heading: 'Reiseführer für Ihre Planung', guide: 'Reiseziel entdecken', hotels: 'Hotels vergleichen' },
  tr: { heading: 'Seyahatinizi planlamak için rehberler', guide: 'Destinasyonu keşfedin', hotels: 'Otelleri karşılaştırın' },
  es: { heading: 'Guías para planificar tu estancia', guide: 'Descubre el destino', hotels: 'Compara hoteles' },
  zh: { heading: '行程规划指南', guide: '探索目的地', hotels: '比较酒店' },
  pt: { heading: 'Guias para planejar sua viagem', guide: 'Explore o destino', hotels: 'Compare hotéis' },
  it: { heading: 'Guide per organizzare il soggiorno', guide: 'Scopri la destinazione', hotels: 'Confronta gli hotel' },
};

export function TravelGuideLinks({ locale }: { locale: TravelLocale }) {
  const labels = copy[locale];
  const guides = featuredDestinations.flatMap(slug => {
    const destination = destinationBySlug.get(slug);
    if (!destination || !isTravelGuideIndexable(slug, 'destinations', locale)) return [];
    return [{
      slug,
      name: getLocalizedGuide(slug, locale)?.name || nativeTravelName(slug, locale, destination.name),
      hasHotels: isTravelGuideIndexable(slug, 'hotels', locale),
    }];
  });
  if (guides.length === 0) return null;

  return <section className="container-editorial py-10 sm:py-14" aria-labelledby="travel-planning-guides">
    <h2 id="travel-planning-guides" className="text-2xl font-semibold text-[#172c3c] sm:text-3xl">{labels.heading}</h2>
    <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {guides.map(({ slug, name, hasHotels }) => <li key={slug} className="rounded-xl border border-[#dde5eb] p-4">
        <h3 className="font-semibold text-[#172c3c]">{name}</h3>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#006da5]">
          <Link href={travelHref(locale, `destinations/${slug}`)} aria-label={`${labels.guide} · ${name}`} className="underline underline-offset-4">
            {labels.guide}
          </Link>
          {hasHotels && <Link href={travelHref(locale, `hotels/${slug}`)} aria-label={`${labels.hotels} · ${name}`} className="underline underline-offset-4">
            {labels.hotels}
          </Link>}
        </div>
      </li>)}
    </ul>
  </section>;
}
