import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { locales, localeNames, type Locale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';
import { directoryCopy, directoryPageSize, directoryTopics, getSiteDirectory, type DirectoryTopic } from '@/lib/siteDirectory';

type Props = { params: { parts?: string[] } };
export const revalidate = 3600;

function route(parts: string[] = []) {
  const [language='fr',topic,page='1'] = parts;
  if (!locales.includes(language as Locale) || parts.length>3 || (topic && !directoryTopics.includes(topic as DirectoryTopic)) || !/^[1-9]\d*$/.test(page)) notFound();
  const locale = language as Locale;
  return {locale,topic:topic as DirectoryTopic | undefined,page:Number(page)};
}

export function generateMetadata({params}: Props) {
  const {locale,topic,page} = route(params.parts);
  const copy = directoryCopy[locale];
  const title = topic ? copy[topic]+' — '+copy.title : copy.title;
  const canonicalParts = params.parts?.length ? params.parts.join('/') : 'fr';
  return buildMetadata({locale:'fr',path:'/guides/'+canonicalParts,title:page===1?title:title+' · '+page,description:copy.title+' · Bosphoras',alternates:null});
}

export default async function DirectoryPage({params}: Props) {
  if (!params.parts?.length) permanentRedirect('/guides/fr');
  const {locale,topic,page} = route(params.parts);
  const copy = directoryCopy[locale];
  const entries = (await getSiteDirectory()).filter(entry=>entry.locale===locale);
  const selected = entries.filter(entry=>!topic || entry.topic===topic).sort((a,b)=>a.title.localeCompare(b.title,locale));
  const pageCount = Math.ceil(selected.length/directoryPageSize);
  if (topic && (pageCount===0 || page>pageCount)) notFound();
  const root = '/guides/'+locale;
  return <div lang={locale} dir={locale==='ar'?'rtl':'ltr'} className="min-h-screen bg-[#f5f5f3] text-[#202629]">
    <main className="mx-auto max-w-6xl px-6 py-12">
      <Link href={locale==='fr'?'/':'/'+locale} className="underline">Bosphoras · {copy.home}</Link>
      <nav aria-label={copy.languages} className="my-8 flex flex-wrap gap-5">{locales.map(code=><Link key={code} href={'/guides/'+code} hrefLang={code} className="underline">{localeNames[code]}</Link>)}</nav>
      <h1 className="font-serif text-4xl">{topic?copy[topic]:copy.title}</h1>
      <nav aria-label={copy.title} className="my-8 flex flex-wrap gap-4"><Link href={root} className="underline">{copy.title}</Link>{directoryTopics.filter(t=>entries.some(e=>e.topic===t)).map(t=><Link key={t} href={root+'/'+t} aria-current={topic===t?'page':undefined} className="underline">{copy[t]}</Link>)}</nav>
      {topic && <ul className="grid gap-4 md:grid-cols-2">{selected.slice((page-1)*directoryPageSize,page*directoryPageSize).map(entry=><li key={entry.href}><Link href={entry.href} prefetch={false} className="block border-b border-[#d9dede] py-4 leading-7 hover:underline">{entry.title}</Link></li>)}</ul>}
      {topic && <nav aria-label={copy.pages} className="mt-10 flex flex-wrap gap-4">{Array.from({length:pageCount},(_,i)=>i+1).map(n=><Link key={n} href={root+'/'+topic+(n===1?'':'/'+n)} aria-current={n===page?'page':undefined} className="border border-[#d9dede] px-4 py-2">{n}</Link>)}</nav>}
    </main>
  </div>;
}
