import { cache } from 'react';
import sitemap from '@/app/sitemap';
import { allPages } from '@/data/pages';
import { highPotentialGuides } from '@/data/highPotentialPages';
import { programmaticPages } from '@/data/programmatic/pages';
import { allBosphorasSeoPages } from '@/data/bosphorasSeoRegistry';
import { getCanonicalUrl } from '@/lib/routes';
import { locales, type Locale } from '@/lib/i18n';

export const directoryTopics = ['services','tax','relocation','property','health','business','travel','other'] as const;
export type DirectoryTopic = typeof directoryTopics[number];
export const directoryCopy = {
  fr: { title:'Guides et services', home:'Accueil', languages:'Langues', pages:'Pages', services:'Services locaux', tax:'Fiscalité et comparaisons', relocation:'Installation et résidence', property:'Immobilier et investissement', health:'Santé et assurance', business:'Entreprises et démarches', travel:'Voyages et transferts', other:'Informations pratiques' },
  en: { title:'Guides and services', home:'Home', languages:'Languages', pages:'Pages', services:'Local services', tax:'Tax and comparisons', relocation:'Relocation and residence', property:'Property and investment', health:'Health and insurance', business:'Business and administration', travel:'Travel and transfers', other:'Practical information' },
  ru: { title:'Руководства и услуги', home:'Главная', languages:'Языки', pages:'Страницы', services:'Местные услуги', tax:'Налоги и сравнения', relocation:'Переезд и резиденция', property:'Недвижимость и инвестиции', health:'Здоровье и страхование', business:'Бизнес и документы', travel:'Путешествия и трансферы', other:'Практическая информация' },
  ar: { title:'الأدلة والخدمات', home:'الرئيسية', languages:'اللغات', pages:'الصفحات', services:'الخدمات المحلية', tax:'الضرائب والمقارنات', relocation:'الانتقال والإقامة', property:'العقارات والاستثمار', health:'الصحة والتأمين', business:'الأعمال والإجراءات', travel:'السفر والتنقل', other:'معلومات عملية' },
};

export const directoryPageSize = 60;

export const getSiteDirectory = cache(async () => {
  const titles = new Map<string,string>();
  const topics = new Map<string,DirectoryTopic>();
  function register(url: string, title: string, topic: DirectoryTopic) {
    const path = decodeURI(new URL(url, 'https://www.bosphoras.com').pathname);
    titles.set(path,title);
    topics.set(path,topic);
  }
  for (const locale of locales) for (const page of allPages[locale]) register(getCanonicalUrl(locale,page.slug),page.title,'other');
  const guideTopics: Record<string,DirectoryTopic> = {tax:'tax',relocation:'relocation',city:'relocation',health:'health',business:'business',investor:'property',property:'property',concierge:'services'};
  for (const guide of highPotentialGuides) register(getCanonicalUrl(guide.locale,guide.slug),guide.title,guideTopics[guide.theme] || 'other');
  const serviceTopics: Record<string,DirectoryTopic> = {relocation:'relocation','legal-tax':'tax','business-setup':'business',property:'property','health-insurance':'health','vip-transport':'travel',hospitality:'travel'};
  for (const page of programmaticPages) register(getCanonicalUrl(page.locale,page.slug),page.title,serviceTopics[page.service.category] || 'services');
  const seoTopics: Record<string,DirectoryTopic> = {tax:'tax',comparison:'tax',relocation:'relocation',business:'business',property:'property',privateDesk:'services',trade:'business'};
  for (const page of allBosphorasSeoPages) for (const locale of locales) register(page.slugs[locale],page.titles[locale],seoTopics[page.category] || 'other');
  return (await sitemap()).filter(entry=>!new URL(entry.url).pathname.startsWith('/guides')).map(entry=>{
    const pathname = decodeURI(new URL(entry.url).pathname);
    const first = pathname.split('/')[1];
    const locale = locales.includes(first as Locale) ? first as Locale : 'fr';
    const travel = /\/(?:travel|transfer[^/]*|transfert[^/]*)\//.test(pathname) || /\/(?:voyages|trips|puteshestviya|rihlat)$/.test(pathname);
    return { href:new URL(entry.url).pathname, locale, topic:travel?'travel' as const:topics.get(pathname) || 'other', title:titles.get(pathname) || pathname.split('/').filter(Boolean).at(-1)?.replace(/-/g,' ') || directoryCopy[locale].home };
  }).filter(entry=>!/^\/(?:de|tr|es|it|pt|zh)(?:\/|$)/.test(entry.href));
});
