import { taxRelocationPaths } from '@/data/taxRelocationPaths';
import type { MetadataRoute } from 'next';
import { indexedTravelUrls } from '@/data/travel/guideIndexation';
import { travelPlanningNotesFor, travelPlanningNotesUpdatedOn } from '@/data/travel/planningNotes';
import { bookingCollectionPath, collectionReleased } from '@/lib/travel/collectionPresentation';
import { travelLanguageInfo } from '@/lib/travel/i18n';
import seoRedirects from '@/data/seo-redirects.json';
import { locales } from '@/lib/i18n';
import { siteUrl } from '@/lib/routes';
import { allPages } from '@/data/pages';
import { getCanonicalUrl } from '@/lib/routes';
import { highPotentialGuides, getEditorialGuideForSeoKey } from '@/data/highPotentialPages';
import { programmaticPages } from '@/data/programmatic/pages';
import { ENABLE_ALL_PROGRAMMATIC_PAGES, ENABLE_PRIORITY_3_IN_SITEMAP } from '@/lib/launchConfig';
import { longTailTaxSitemapUrls } from '@/data/longTailTaxRoutes';
import { allBosphorasSeoPages } from '@/data/bosphorasSeoRegistry';
import { getPropertyPath, globalPropertyHubPaths } from '@/data/propertyDesk';
import { fetchPublishedProperties } from '@/lib/propertyStore';
import {
  getTransferKeywordHref,
  transferKeywordClusters,
  transferLocales,
  transferMainPaths,
} from '@/lib/transferKeywordSeo';

function programmaticPriority(priorityLevel: 1 | 2 | 3) {
  if (priorityLevel === 1) return 0.75;
  if (priorityLevel === 2) return 0.65;
  return 0.45;
}

function absoluteUrl(path: string) {
  return `${siteUrl}${path}`;
}

function normalizeDomain(url: string) {
  return url.replace('https://www.bosphoras.com', siteUrl).replace('https://bosphoras.com', siteUrl);
}

function encodeSitemapUrl(url: string) {
  // URL preserves existing percent escapes instead of encoding them twice.
  return new URL(normalizeDomain(url)).href;
}

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  const seenUrls = new Set<string>();

  const redirectSources = new Set(seoRedirects.map((entry) => entry.source));

  function addEntry(entry: MetadataRoute.Sitemap[number]) {
    if (redirectSources.has(decodeURI(new URL(entry.url).pathname))) return;
    const encodedUrl = encodeSitemapUrl(entry.url);
    if (seenUrls.has(encodedUrl)) return;
    seenUrls.add(encodedUrl);
    entries.push({ ...entry, url: encodedUrl });
  }

  addEntry({ url: absoluteUrl('/investissement'), changeFrequency: 'monthly', priority: 0.93 });
  addEntry({ url: absoluteUrl('/en/investment'), changeFrequency: 'monthly', priority: 0.93 });
  addEntry({ url: absoluteUrl('/investissement/investisseurs'), changeFrequency: 'monthly', priority: 0.94 });
  addEntry({ url: absoluteUrl('/en/investment/investors'), changeFrequency: 'monthly', priority: 0.94 });
  addEntry({ url: absoluteUrl('/investissement/entrepreneurs'), changeFrequency: 'monthly', priority: 0.94 });
  addEntry({ url: absoluteUrl('/en/investment/entrepreneurs'), changeFrequency: 'monthly', priority: 0.94 });
  addEntry({ url: absoluteUrl('/investissement/projets'), changeFrequency: 'monthly', priority: 0.94 });
  addEntry({ url: absoluteUrl('/en/investment/projects'), changeFrequency: 'monthly', priority: 0.94 });
  for(const locale of ['ru','ar']) for(const section of ['','/projects','/investors','/entrepreneurs']) addEntry({url:absoluteUrl('/'+locale+'/investment'+section),changeFrequency:'monthly',priority:0.9});
  for (const code of ['aqma','qenerzy','bosphoras-luxury-stays','cliniqeo','medsestra','lovelockparis']) {
    addEntry({ url: absoluteUrl('/investissement/projets/'+code), changeFrequency:'weekly', priority:0.85 });
    addEntry({ url: absoluteUrl('/en/investment/projects/'+code), changeFrequency:'weekly', priority:0.85 });
    for(const locale of ['ru','ar']) addEntry({url:absoluteUrl('/'+locale+'/investment/projects/'+code),changeFrequency:'weekly',priority:0.85});
  }

  for (const path of Object.values(taxRelocationPaths)) addEntry({url:absoluteUrl(path),changeFrequency:'monthly',priority:0.95,lastModified:new Date('2026-11-18')});
  // Additional public editorial and institutional routes.
  for (const path of [
  "/agro-industrie-turquie-investissement-fiscalite",
  "/ar/agribusiness-turkey-investment-tax",
  "/ar/finance-fintech-turkey-istanbul-finance-center",
  "/ar/holding-regional-headquarters-turkey",
  "/ar/import-export-turkey-transit-trade",
  "/ar/startup-turkey-tax-benefits-investors",
  "/ar/الانتقال-المؤسسي-إلى-تركيا",
  "/en/agribusiness-turkey-investment-tax",
  "/en/corporate-relocation-turkey",
  "/en/finance-fintech-turkey-istanbul-finance-center",
  "/en/holding-regional-headquarters-turkey",
  "/en/import-export-turkey-transit-trade",
  "/en/startup-turkey-tax-benefits-investors",
  "/finance-fintech-turquie-istanbul-finance-center",
  "/holding-siege-regional-turquie",
  "/import-export-turquie-transit-trade",
  "/relocation-corporate-turquie",
  "/ru/agropromyshlennost-turtsiya-investitsii-nalogi",
  "/ru/finansy-fintech-turtsiya-istanbul-finance-center",
  "/ru/holding-regionalnyy-ofis-turtsiya",
  "/ru/import-export-turtsiya-tranzitnaya-torgovlya",
  "/ru/korporativnyy-relokeyshn-v-turtsiyu",
  "/ru/startup-turtsiya-nalogovye-lgoty-investory",
  "/startup-turquie-avantages-fiscaux-investisseurs",
  "/carrieres",
  "/en/carrieres",
  "/ru/carrieres",
  "/ar/carrieres",
  "/mentions-legales",
  "/cgu",
  "/cgv",
  "/confidentialite",
  "/cookies",
  "/protection-informations-confidentielles"
]) {
    addEntry({ url: absoluteUrl(path), changeFrequency: 'monthly', priority: 0.7 });
  }

  for (const locale of locales) {
    for (const page of allPages[locale]) {
      const url = getCanonicalUrl(locale, page.slug);
      addEntry({
        url,
        changeFrequency: 'monthly',
        priority: page.id === 'home' ? 1.0 : page.id === 'private-assessment' ? 0.9 : 0.8,
      });
    }
  }

  for (const guide of highPotentialGuides) {
    addEntry({
      url: getCanonicalUrl(guide.locale, guide.slug),
      lastModified: new Date(guide.updatedAt),
      changeFrequency: 'monthly',
      priority: 0.9,
    });
  }

  if (ENABLE_ALL_PROGRAMMATIC_PAGES) {
    for (const page of programmaticPages) {
      if (!page.isIndexable) continue;
      if (page.service.priorityLevel === 3 && !ENABLE_PRIORITY_3_IN_SITEMAP) continue;

      addEntry({
        url: getCanonicalUrl(page.locale, page.slug),
        changeFrequency: 'monthly',
        priority: programmaticPriority(page.service.priorityLevel),
      });
    }
  }

  const legacySeoPages = [
    'https://www.bosphoras.com/exoneration-fiscale-turquie-revenus-etrangers',
    'https://www.bosphoras.com/en/turkey-tax-exemption-foreign-income',
    'https://www.bosphoras.com/ru/nalogovaya-lgota-turtsiya-inostrannye-dokhody',
    'https://www.bosphoras.com/ar/turkey-tax-exemption-foreign-income',
    'https://www.bosphoras.com/strategie-fiscale-turquie-investisseurs-etrangers',
    'https://www.bosphoras.com/en/turkey-tax-strategy-foreign-investors',
    'https://www.bosphoras.com/ru/nalogovaya-strategiya-turtsii-inostrannye-investory',
    'https://www.bosphoras.com/ar/turkey-tax-strategy-foreign-investors',
    'https://www.bosphoras.com/exoneration-fiscale-turquie-20-ans-nouveaux-residents',
    'https://www.bosphoras.com/en/turkey-20-year-tax-exemption-new-residents',
    'https://www.bosphoras.com/ru/turtsiya-20-let-nalogovaya-lgota-novye-rezidenty',
    'https://www.bosphoras.com/ar/turkey-20-year-tax-exemption-new-residents',
    'https://www.bosphoras.com/istanbul-finance-center-avantages-fiscaux-investisseurs',
    'https://www.bosphoras.com/en/istanbul-finance-center-tax-benefits-investors',
    'https://www.bosphoras.com/ru/istanbul-finance-center-nalogovye-lgoty-investory',
    'https://www.bosphoras.com/ar/istanbul-finance-center-tax-benefits-investors',
    'https://www.bosphoras.com/societe-turquie-transit-trade-commerce-international',
    'https://www.bosphoras.com/en/turkey-company-transit-trade-international-commerce',
    'https://www.bosphoras.com/ru/kompaniya-turtsiya-tranzitnaya-torgovlya',
    'https://www.bosphoras.com/ar/turkey-company-transit-trade-international-commerce',
    'https://www.bosphoras.com/centres-services-qualifies-turquie-avantages-fiscaux',
    'https://www.bosphoras.com/en/qualified-service-centers-turkey-tax-benefits',
    'https://www.bosphoras.com/ru/kvalifitsirovannye-servisnye-tsentry-turtsiya',
    'https://www.bosphoras.com/ar/qualified-service-centers-turkey-tax-benefits',
    'https://www.bosphoras.com/family-office-turquie-istanbul',
    'https://www.bosphoras.com/en/family-office-turkey-istanbul',
    'https://www.bosphoras.com/ru/family-office-turtsiya-stambul',
    'https://www.bosphoras.com/ar/family-office-turkey-istanbul',
    'https://www.bosphoras.com/industrie-fabrication-turquie-impot-societe-12-5',
    'https://www.bosphoras.com/en/turkey-manufacturing-corporate-tax-12-5',
    'https://www.bosphoras.com/ru/proizvodstvo-turtsiya-nalog-na-pribyl-12-5',
    'https://www.bosphoras.com/ar/turkey-manufacturing-corporate-tax-12-5',
    'https://www.bosphoras.com/turquie-vs-dubai-investisseurs-fiscalite',
    'https://www.bosphoras.com/en/turkey-vs-dubai-investors-tax',
    'https://www.bosphoras.com/ru/turtsiya-vs-dubai-investory-nalogi',
    'https://www.bosphoras.com/ar/turkey-vs-dubai-investors-tax',
  ];

  for (const url of [...legacySeoPages, ...longTailTaxSitemapUrls]) {
    addEntry({
      url,
      changeFrequency: 'weekly',
      priority: 0.95,
    });
  }

  for (const page of allBosphorasSeoPages) {
    for (const [locale, urlPath] of Object.entries(page.slugs)) {
      const guide = getEditorialGuideForSeoKey(page.key, locale as (typeof locales)[number]);
      if (guide) continue; // The authoritative editorial URL was added above.
      addEntry({
        url: absoluteUrl(urlPath),
        changeFrequency: 'weekly',
        priority: 0.96,
      });
    }
  }

  for (const locale of transferLocales) {
    addEntry({
      url: absoluteUrl(transferMainPaths[locale]),
      changeFrequency: 'weekly',
      priority: 0.98,
    });

    for (const group of transferKeywordClusters[locale]) {
      for (const term of group.terms) {
        addEntry({
          url: absoluteUrl(getTransferKeywordHref(locale, term)),
            changeFrequency: 'weekly',
          priority: 0.92,
        });
      }
    }
  }

  // Same approval gate as page robots and reciprocal HTML hreflang. No drafts in sitemap.
  for(const url of indexedTravelUrls(siteUrl)) {
    // The neutral French /travel entrance redirects to the booking engine in production.
    if(collectionReleased&&url===siteUrl+'/travel') continue;
    const path = new URL(url).pathname;
    const guide = path.match(/\/travel\/(destinations|hotels)\/([^/]+)$/);
    const frenchOrEnglish = path.startsWith('/travel/') || path.startsWith('/en/travel/');
    const planningUpdate = guide && frenchOrEnglish && travelPlanningNotesFor(guide[2], guide[1] === 'hotels' ? 'hotels' : 'destination');
    const lastModified = guide ? new Date(planningUpdate ? travelPlanningNotesUpdatedOn : '2026-11-26') : undefined;
    addEntry({url,changeFrequency:'monthly',priority:0.8,...(lastModified ? {lastModified} : {})});
  }
  if (collectionReleased) {
    for (const {code} of travelLanguageInfo) addEntry({
      url: siteUrl + bookingCollectionPath(code), changeFrequency: 'weekly', priority: 0.85,
    });
  }

  for(const locale of locales) addEntry({url:getCanonicalUrl(locale,globalPropertyHubPaths[locale]),changeFrequency:'weekly',priority:0.9});
  const publishedProperties = await fetchPublishedProperties();
  for (const property of publishedProperties) {
    for (const locale of locales) {
      addEntry({
        url: getCanonicalUrl(locale, getPropertyPath(locale, property)),
        lastModified: new Date(property.updatedAt),
        changeFrequency: property.status === 'available' ? 'weekly' : 'monthly',
        priority: property.featured ? 0.95 : 0.88,
      });
    }
  }

  for (const locale of locales) {
    if (locale !== 'fr') addEntry({ url: getCanonicalUrl(locale, '/contact'), changeFrequency: 'monthly', priority: 0.8 });
    addEntry({ url: getCanonicalUrl(locale, '/peninsula-istanbul'), changeFrequency: 'monthly', priority: 0.7 });
  }
  for (const path of locales.map(locale=>'/guides/'+locale)) {
    addEntry({url:absoluteUrl(path),changeFrequency:'weekly',priority:0.7});
  }
  return entries;
}

export { siteUrl };
