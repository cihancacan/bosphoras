import Link from 'next/link';
import { isTravelGuideIndexable } from '@/data/travel/guideIndexation';
import { travelHref } from '@/lib/travel/i18n';

import { travelPlanningNotesFor, type TravelPlanningLanguage, type TravelPlanningVariant } from '@/data/travel/planningNotes';

export function TravelPlanningNotes({ slug, locale, variant }: { slug: string; locale: TravelPlanningLanguage; variant: TravelPlanningVariant }) {
  const note = travelPlanningNotesFor(slug, variant);
  if (!note) return null;

  const related = note.related;
  const relatedIsPublic = isTravelGuideIndexable(related.slug, 'destinations', locale);
  const linkClass = 'underline underline-offset-4';

  return <section className="mx-auto max-w-7xl px-5 py-12 sm:py-16" aria-labelledby={note.id}>
    <h2 id={note.id} className="font-sans text-3xl font-normal sm:text-4xl">{note.title[locale]}</h2>
    <p className="mt-4 max-w-3xl text-sm leading-7 text-[#435761]">{note.text[locale]}</p>
    {relatedIsPublic && <p className="mt-4 text-sm font-semibold text-[#193344]">
      <Link className={linkClass} href={travelHref(locale, `destinations/${related.slug}`)}>{related.label[locale]}</Link>
    </p>}
    <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#006da5]">
      {note.sources.map(source => <li key={source.href}>
        <a className={linkClass} href={source.href}>{source.label[locale]}</a>
      </li>)}
    </ul>
  </section>;
}
