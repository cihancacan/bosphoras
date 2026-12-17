import { z } from 'zod';

const dayMs = 86_400_000;
const dateInIstanbul = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Istanbul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const feedSchema = z.object({
  publicRates: z.unknown(),
  comparisons: z.unknown().optional(),
});

/** Keep one Thu–Sun stay all week, starting two Thursdays after this week's Thursday. */
export function bosAlgoRateWindow(now = Date.now()) {
  const parts = Object.fromEntries(dateInIstanbul.formatToParts(now).map(part => [part.type, part.value]));
  const today = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
  const weekday = (new Date(today).getUTCDay() + 6) % 7;
  const arrival = today + (17 - weekday) * dayMs;
  const isoDay = (value: number) => new Date(value).toISOString().slice(0, 10);
  return {
    day: isoDay(today),
    checkin: isoDay(arrival),
    checkout: isoDay(arrival + 3 * dayMs),
    nextRefresh: today + dayMs - 3 * 3600000,
  };
}

/** Read a controlled feed of verified offers. No supplier call is made per visitor or currency. */
export async function loadBosAlgoRateFeed(now: number) {
  const source = process.env.BOSALGO_VERIFIED_RATE_FEED_URL;
  const token = process.env.BOSALGO_VERIFIED_RATE_FEED_TOKEN;
  if (!source || !token) return null;

  const window = bosAlgoRateWindow(now);
  try {
    const url = new URL(source);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    url.searchParams.set('day', window.day);
    url.searchParams.set('checkin', window.checkin);
    url.searchParams.set('checkout', window.checkout);
    url.searchParams.set('adults', '2');
    url.searchParams.set('rooms', '1');
    const response = await fetch(url, {
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
      redirect: 'error',
      signal: AbortSignal.timeout(4500),
      next: { revalidate: 3600 },
    });
    if (!response.ok) return null;
    const parsed = feedSchema.safeParse(await response.json());
    if (!parsed.success) return null;
    return { ...parsed.data, window };
  } catch {
    return null;
  }
}
