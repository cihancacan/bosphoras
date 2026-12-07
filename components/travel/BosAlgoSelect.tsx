'use client';

import { useEffect, useState } from 'react';
import { Building2, CalendarCheck2, Coffee, Info } from 'lucide-react';
import hotels from '@/data/travel/bosAlgoSelectHotels.json';
import exteriorCredits from '@/data/travel/bosAlgoSelectPhotoCredits.json';
import type { TravelLocale } from '@/lib/travel/i18n';
import type { BosAlgoComparison } from '@/lib/travel/bosAlgoCompare';
import type { BosAlgoPublicRate } from '@/lib/travel/bosAlgoPublicRates';
import { bosAlgoBookingHref } from '@/lib/travel/bosAlgoSelectBooking';
import { bosAlgoCardCopy, bosAlgoPublicRateCopy } from './bosAlgoPublicRateCopy';
import { bosAlgoSelectCopy, bosAlgoSelectCities } from './bosAlgoSelectCopy';
import styles from './BosAlgoSelect.module.css';

const sourceNames = { booking: 'Booking.com', expedia: 'Expedia', hotels: 'Hotels.com' };
const credits: Partial<Record<string, { author: string; source: string; licence?: string; licenceUrl?: string; resized?: boolean }>> = exteriorCredits;

export function BosAlgoSelect({ locale }: { locale: TravelLocale }) {
  const t = bosAlgoSelectCopy[locale];
  const copy = bosAlgoPublicRateCopy[locale];
  const labels = bosAlgoCardCopy[locale];
  const [comparisons, setComparisons] = useState<BosAlgoComparison[]>([]);
  const [publicRates, setPublicRates] = useState<BosAlgoPublicRate[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let compared: BosAlgoComparison[] = [];
    let observed: BosAlgoPublicRate[] = [];

    function removeExpired() {
      clearTimeout(timer);
      const now = Date.now();
      compared = compared.filter(rate => Date.parse(rate.expiresAt) > now);
      observed = observed.filter(rate => Date.parse(rate.expiresAt) > now);
      setComparisons(compared);
      setPublicRates(observed);
      const nextExpiry = Math.min(...[...compared, ...observed].map(rate => Date.parse(rate.expiresAt)));
      if (Number.isFinite(nextExpiry)) timer = setTimeout(removeExpired, nextExpiry - now);
    }

    document.addEventListener('visibilitychange', removeExpired);
    fetch('/api/travel/bosalgo-select', { cache: 'no-store', signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (controller.signal.aborted || !data) return;
        compared = Array.isArray(data.comparisons) ? data.comparisons : [];
        observed = Array.isArray(data.publicRates) ? data.publicRates : [];
        removeExpired();
      })
      .catch(() => { /* Reservation links remain usable when rates are unavailable. */ });
    return () => {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', removeExpired);
    };
  }, []);

  const date = new Intl.DateTimeFormat(locale, {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Istanbul',
  });

  function money(minor: number, currency: string) {
    const format = new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: 0 });
    const digits = format.resolvedOptions().maximumFractionDigits;
    return format.format(minor / 10 ** digits);
  }

  return (
    <section id="bosalgo-select" aria-labelledby="bosalgo-select-title" className={styles.section} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <p className={styles.eyebrow}>BosAlgo™ Select</p>
      <h2 id="bosalgo-select-title" className={styles.title}>{t.title}</h2>
      <p className={styles.intro}>{t.intro}</p>
      <div className={styles.grid}>
        {hotels.map((hotel, index) => {
          const comparison = comparisons.find(rate => rate.hotelId === hotel.hotelId);
          const observation = publicRates.find(rate => rate.hotelId === hotel.hotelId);
          const rate = comparison ?? observation;
          const stayTotal = comparison?.bosphorasMinor ?? observation?.stayTotalMinor;
          const stayDates = rate ? [new Date(rate.checkin), new Date(rate.checkout)] as const : null;
          const nights = stayDates ? (stayDates[1].getTime() - stayDates[0].getTime()) / 86400000 : 0;
          const nightlyPrice = stayTotal !== undefined && rate && nights > 0
            ? money(Math.round(stayTotal / nights), rate.currency) : null;
          const freeCancellation = !comparison && Boolean(observation?.freeCancellationBefore);
          const breakfast = !comparison && observation?.board === 'breakfast';
          const credit = credits[hotel.key];
          const approximate = !comparison && Boolean(observation?.additionalFeesMinor);
          const board = comparison ? `${t.board}: ${comparison.board}` : observation ? copy[observation.board] : '';

          return (
            <article key={hotel.key} className={styles.card}>
              <div className={styles.visual}>
                {hotel.image
                  ? <img src={hotel.image} alt={hotel.name} className={styles.image} loading="lazy" width={640} height={480} />
                  : <Building2 className={styles.emptyVisual} aria-hidden="true" />}
              </div>
              <div className={styles.body}>
                <div className={styles.identity}>
                  <p className={styles.city}>{bosAlgoSelectCities[locale][index]}</p>
                  <h3 className={styles.name}>{hotel.name}</h3>
                </div>
                {rate && nightlyPrice ? (
                  <div className={styles.observedRate} data-bosalgo-public-rate={comparison ? undefined : ''}>
                    <p className={styles.nightly}>
                      <strong className={styles.price}>
                        {approximate && '≈ '}
                        <bdi>{nightlyPrice}</bdi>
                      </strong>
                      <span>{labels.nightly}</span>
                    </p>
                    {(freeCancellation || breakfast) && (
                      <ul className={styles.benefits}>
                        {freeCancellation && <li><CalendarCheck2 aria-hidden="true" />{labels.freeCancellation}</li>}
                        {breakfast && <li><Coffee aria-hidden="true" />{copy.breakfast}</li>}
                      </ul>
                    )}
                  </div>
                ) : (
                  <p className={styles.fallback}>{t.fallback}</p>
                )}
                <details className={styles.information}>
                  <summary aria-label={`${t.conditions} · ${hotel.name}`} title={t.conditions}>
                    <Info aria-hidden="true" />
                  </summary>
                  <div className={styles.details}>
                    {rate && stayDates && stayTotal !== undefined && (
                      <>
                        <p>{date.formatRange(...stayDates)} · 1 {t.room} · {rate.adults} {t.adults}
                          {rate.childrenAges.length > 0 && ` · ${rate.childrenAges.length} ${t.children} (${rate.childrenAges.join(', ')})`}
                        </p>
                        <p>{rate.room} · {board}</p>
                        <p><strong>{t.total} · Bosphoras</strong> <bdi>{approximate && '≈ '}{money(stayTotal, rate.currency)}</bdi></p>
                        {comparison ? (
                          <>
                            <p>{t.versus} {sourceNames[comparison.source]} <bdi>{money(comparison.competitorMinor, comparison.currency)}</bdi></p>
                            {comparison.savingMinor > 0 && <p className={styles.saving}>{t.saving} <bdi>{money(comparison.savingMinor, comparison.currency)}</bdi></p>}
                            <p>{t.taxes}</p>
                            <p>{comparison.refundable ? t.refundable : t.nonrefundable}</p>
                            {comparison.cancellation.penalties.map(penalty => (
                              <p key={penalty.from}>{penalty.from} · <bdi>{money(penalty.amountMinor, comparison.currency)}</bdi></p>
                            ))}
                            <p>{t.payment} · {comparison.paymentTerms}</p>
                            <p>{t.market} · {comparison.market} / {comparison.nationality}</p>
                          </>
                        ) : (
                          <>
                            <p>{copy.fees}</p>
                            <p>{observation?.freeCancellationBefore
                              ? `${copy.freeBefore} ${date.format(new Date(observation.freeCancellationBefore))}`
                              : t.nonrefundable}</p>
                            <p>{copy.confirm}</p>
                          </>
                        )}
                        <p>{copy.observed} <time dateTime={rate.checkedAt}>{date.format(new Date(rate.checkedAt))}</time></p>
                      </>
                    )}
                    {!rate && !credit && <p>{t.fallback}</p>}
                    {credit && (
                      <p className={styles.photoCredit}>
                        {labels.photo} · <a href={credit.source}>{credit.author}</a>
                        {credit.licenceUrl && <> · <a href={credit.licenceUrl}>{credit.licence}</a></>}
                        {credit.resized && <> · {labels.resized}</>}
                      </p>
                    )}
                  </div>
                </details>
                <a className={styles.action} href={bosAlgoBookingHref(hotel.hotelId, locale, rate)} aria-label={`${t.action} · ${hotel.name}`}>
                  <span>{t.action}</span><span aria-hidden="true">{locale === 'ar' ? '←' : '→'}</span>
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
