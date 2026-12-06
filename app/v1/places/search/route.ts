import { isNuiteeBookingLive, nuiteeLaunch } from '@/lib/travel/nuiteeLaunch';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' };
const json = (body: unknown, status: number) => new Response(JSON.stringify(body), { status, headers });

/** Same-origin autocomplete relay for the official hotel SDK. Only the public
 * place-search endpoint of our configured, activated partner is reachable.
 * No arbitrary URLs, credentials, payment data or booking calls. */
export async function GET(request: Request) {
  if (!isNuiteeBookingLive()) return json({ predictions: [] }, 503);
  const params = new URL(request.url).searchParams;
  const query = (params.get('query') ?? '').trim();
  const language = params.get('language') ?? 'en';
  if (query.length < 3 || query.length > 160 || /[\u0000-\u001f\u007f]/.test(query) ||
      !['fr','en','ru','ar','de','tr','es','pt','it','zh'].includes(language)) {
    return json({ predictions: [] }, 400);
  }
  const url = new URL('/v1/places/search', nuiteeLaunch.origin);
  url.searchParams.set('query', query);
  url.searchParams.set('language', language);
  try {
    const upstream = await fetch(url, { headers: { Accept: 'application/json' }, redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(6000) });
    if (!upstream.ok) return json({ predictions: [] }, 502);
    const body = await upstream.json();
    if (!Array.isArray(body?.predictions)) return json({ predictions: [] }, 502);
    return json({ predictions: body.predictions }, 200);
  } catch {
    return json({ predictions: [] }, 502);
  }
}
