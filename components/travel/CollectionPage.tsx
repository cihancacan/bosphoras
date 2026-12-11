import { PrivateTravelCollection } from '@/components/travel/PrivateTravelCollection';
import { TravelGuideLinks } from '@/components/travel/TravelGuideLinks';
import { collectionDescriptions } from '@/lib/travel/collectionMetadata';
import { bookingCollectionPath, travelCollectionTitles } from '@/lib/travel/collectionPresentation';
import { travelText, type TravelLocale } from '@/lib/travel/i18n';
import { siteUrl } from '@/lib/routes';
import { isNuiteeBookingLive, nuiteeLaunch } from '@/lib/travel/nuiteeLaunch';
import { isBosAlgoSelectEnabled } from '@/lib/travel/bosAlgoSelectLaunch';

export function CollectionPage({ locale }: { locale: TravelLocale }) {
  const url = siteUrl + bookingCollectionPath(locale);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': url + '#webpage',
    url,
    name: travelCollectionTitles[locale],
    description: collectionDescriptions[locale],
    inLanguage: travelText(locale).hreflang,
    isPartOf: { '@type': 'WebSite', url: siteUrl, name: 'BOSPHORAS' },
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema).replace(/</g, '\\u003c')}}/>
    <PrivateTravelCollection
      locale={locale}
      enableBosAlgoSelect={isBosAlgoSelectEnabled()}
      hotelBooking={{ enabled: isNuiteeBookingLive(), origin: nuiteeLaunch.origin }}
      planningGuides={<TravelGuideLinks locale={locale}/>}
    />
  </>;
}
