import { getNuiteeProviderLocale } from './nuiteeWhiteLabel';

type PropertyIdentity = { id: string; name: string };
type CatalogueProperty = { id?: unknown; hotelId?: unknown; name?: unknown; city?: unknown };

export function canonicalHotelName(value: string): string {
  return value.normalize('NFKD').replace(new RegExp('\\p{M}', 'gu'), '').toLowerCase()
    .replace(new RegExp('[^\\p{L}\\p{N}]+', 'gu'), ' ').trim()
    .replace(/^(?:hotel|the)\s+/, '')
    .replace(/\s+(?:hotel and casino|hotel casino|hotel)$/, '').trim();
}

export function exactCatalogueHotel(rows: unknown[], requestedName: string): PropertyIdentity | null {
  const wanted = canonicalHotelName(requestedName);
  if (!wanted) return null;
  const matches = new Map<string, PropertyIdentity>();
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const property = row as CatalogueProperty;
    const id = property.id ?? property.hotelId;
    if (typeof id !== 'string' || !/^lp[a-zA-Z0-9]{1,40}$/.test(id) ||
        typeof property.name !== 'string' || !property.name.trim() || property.name.length > 200) continue;
    const name = canonicalHotelName(property.name);
    const city = typeof property.city === 'string' ? canonicalHotelName(property.city) : '';
    if (name === wanted || (city && wanted === name + ' ' + city)) {
      matches.set(id, { id, name: property.name });
    }
  }
  return matches.size === 1 ? matches.values().next().value ?? null : null;
}

/** The same place-scoped catalogue lookup used by the hotel-engine Preview.
 * A unique exact name is required before a supplier property can be highlighted. */
export async function resolveNuiteeSearchHotel(placeId: string, requestedName: string, locale: string): Promise<PropertyIdentity | null> {
  const key = process.env.NUITEE_API_KEY;
  if (!key) return null;
  const query = requestedName.trim();
  // Supplier catalogue names can omit a city suffix added by the autocomplete.
  // Broaden the lookup only; exact name and locality validation still decide the match.
  const baseName = query.replace(/^(?:hotel|the)\s+/i, '').replace(/\s+hotel\s*&\s*casino$/i, '').trim() || query;
  const lookupName = baseName.split(/\s+/).slice(0, 3).join(' ');
  const url = new URL('https://api.liteapi.travel/v3.0/data/hotels');
  url.search = new URLSearchParams({ placeId, hotelName: lookupName, language: getNuiteeProviderLocale(locale), limit: '40', offset: '0' }).toString();
  try {
    const result = await fetch(url, {
      headers: { 'X-API-Key': key, Accept: 'application/json' },
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(5000),
    });
    if (!result.ok) return null;
    const body = await result.json();
    return Array.isArray(body?.data) && body.data.length < 40
      ? exactCatalogueHotel(body.data, query)
      : null;
  } catch { return null; }
}

/** These native listing parameters were verified on the BOSPHORAS white-label
 * search in Chrome on 2026-12-18. Keep dates, occupancy, language and attribution. */
export function highlightNuiteeHotel(href: string, hotel: PropertyIdentity): string {
  const url = new URL(href);
  url.searchParams.set('name', hotel.name);
  url.searchParams.set('placeTypes', 'lodging,hotel_result');
  url.searchParams.set('searchHotelName', hotel.name);
  url.searchParams.set('highlightHotelId', hotel.id);
  url.searchParams.set('sorting', '1');
  return url.toString();
}
