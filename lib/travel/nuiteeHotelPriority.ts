import { getNuiteeProviderLocale } from './nuiteeWhiteLabel';

type PropertyIdentity = { id: string; name: string; stars: number | null; resort: boolean; hotelTypeId: number | null };
type Coordinates = { latitude: number; longitude: number };
type CatalogueProperty = {
  id?: unknown; hotelId?: unknown; name?: unknown; city?: unknown;
  stars?: unknown; starRating?: unknown; hotelTypeId?: unknown; hotelType?: unknown;
  latitude?: unknown; longitude?: unknown; location?: unknown;
};

export function canonicalHotelName(value: string): string {
  return value.normalize('NFKD').replace(new RegExp('\\p{M}', 'gu'), '').toLowerCase()
    .replace(new RegExp('[^\\p{L}\\p{N}]+', 'gu'), ' ').trim()
    .replace(/^(?:hotel|the)\s+/, '')
    .replace(/\s+(?:hotel and casino|hotel casino|hotel)$/, '').trim();
}

function coordinates(value: unknown): Coordinates | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as Record<string, unknown>;
  const latitude = row.latitude ?? row.lat;
  const longitude = row.longitude ?? row.lng ?? row.lon;
  if (typeof latitude !== 'number' || typeof longitude !== 'number' ||
      !Number.isFinite(latitude) || !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 || Math.abs(longitude) > 180 || (latitude === 0 && longitude === 0)) return null;
  return { latitude, longitude };
}

function nearby(a: Coordinates, b: Coordinates): boolean {
  const rad = Math.PI / 180;
  const dlat = (a.latitude - b.latitude) * rad;
  const dlon = (a.longitude - b.longitude) * rad;
  const h = Math.sin(dlat / 2) ** 2 +
    Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(dlon / 2) ** 2;
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(h))) <= 500;
}

function nameVariants(value: string, city: string): Set<string> {
  const full = canonicalHotelName(value);
  const result = new Set([full]);
  // A property may be listed with an additional chain or collection suffix.
  // Keep distinct property names (e.g. Airport, Tower 1) intact.
  const brandParts = value.split(/\s+[-–—|]\s+|,\s+(?=(?:a |an |the |part of |member of ))|\s+(?:by|member of|part of)\s+/i);
  const suffix = brandParts.slice(1).join(' ');
  const brand = /\b(?:collection|hotel group|hotels and resorts|hotels & resorts|marriott|hilton|accor|ihg|hyatt|radisson|wyndham|best western|dorchester|leading hotels|preferred hotels|inwood|melia|sofitel|mgallery|autograph|intercontinental)\b/i.test(suffix);
  const short = canonicalHotelName(brandParts[0]);
  if (brand && short.split(' ').length >= 2) result.add(short);
  if (city) {
    for (const name of [...result]) {
      if (name.endsWith(' ' + city) && name.slice(0, -city.length - 1).split(' ').length >= 2) {
        result.add(name.slice(0, -city.length - 1));
      }
    }
  }
  return result;
}

function getStars(property: CatalogueProperty): number | null {
  const value = property.stars ?? property.starRating;
  const number = typeof value === 'number' ? value : typeof value === 'string' && /^[1-5](?:\.0|\.5)?$/.test(value) ? Number(value) : NaN;
  return Number.isFinite(number) && number >= 1 && number <= 5 ? Math.floor(number) : null;
}

export function exactCatalogueHotel(rows: unknown[], requestedName: string, placeLocation?: unknown): PropertyIdentity | null {
  const wanted = canonicalHotelName(requestedName);
  if (!wanted) return null;
  const anchor = coordinates(placeLocation);
  const matches = new Map<string, PropertyIdentity>();
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const property = row as CatalogueProperty;
    const id = property.id ?? property.hotelId;
    if (typeof id !== 'string' || !/^lp[a-zA-Z0-9]{1,40}$/.test(id) ||
        typeof property.name !== 'string' || !property.name.trim() || property.name.length > 200) continue;
    const name = canonicalHotelName(property.name);
    const city = typeof property.city === 'string' ? canonicalHotelName(property.city) : '';
    const location = coordinates(property) ?? coordinates(property.location);
    if (anchor && location && !nearby(anchor, location)) continue;
    const exact = name === wanted || (city && wanted === name + ' ' + city);
    // Relax only the commercial name, within the already place-scoped catalogue.
    // If coordinates are provided, reject geographically inconsistent matches.
    const variants = nameVariants(property.name, city);
    const requested = nameVariants(requestedName, city);
    const sameVariant = [...requested].some(candidate => candidate.split(' ').length >= 2 && variants.has(candidate));
    if (!exact && !sameVariant) continue;
    const type = typeof property.hotelType === 'string' ? property.hotelType : '';
    const resort = /\bresort\b/i.test(type) || /\bresort\b/i.test(property.name);
    const typeId = Number(property.hotelTypeId);
    matches.set(id, { id, name: property.name, stars: getStars(property), resort,
      hotelTypeId: /\bresort\b/i.test(type) && Number.isInteger(typeId) && typeId > 0 ? typeId : null });
  }
  return matches.size === 1 ? matches.values().next().value ?? null : null;
}

/** Two bounded, place-scoped catalogue searches. No booking or payment calls. */
export async function resolveNuiteeSearchHotel(placeId: string, requestedName: string, locale: string): Promise<PropertyIdentity | null> {
  const key = process.env.NUITEE_API_KEY;
  if (!key) return null;
  const query = requestedName.trim();
  const baseName = query.replace(/^(?:h[oô]tel|the)\s+/i, '').replace(/\s+hotel\s*&\s*casino$/i, '').trim() || query;
  const lookupName = baseName.split(/\s+/).slice(0, 3).join(' ');
  const signal = AbortSignal.timeout(7000);
  const fetchCatalogue = async (hotelName: string | null, language: string) => {
    const url = new URL('https://api.liteapi.travel/v3.0/data/hotels');
    const limit = hotelName ? 80 : 200;
    url.search = new URLSearchParams({ placeId, ...(hotelName ? { hotelName } : {}), language, limit: String(limit), offset: '0' }).toString();
    try {
      const response = await fetch(url, { headers: { 'X-API-Key': key, Accept: 'application/json' },
        cache: 'no-store', redirect: 'error', signal });
      if (!response.ok) return null;
      const body = await response.json();
      if (!Array.isArray(body?.data) || body.data.length >= limit) return null;
      const placeLocation = body.place?.location ?? body.place;
      const exact = exactCatalogueHotel(body.data, query, placeLocation);
      if (exact) return exact;
      // The catalogue returns place metadata in the requested language. Use the
      // English name of this same place ID to reconcile localized Google names.
      const placeTypes = Array.isArray(body.place?.types) ? body.place.types : [];
      if (placeTypes.length && !placeTypes.some((type: unknown) => type === 'lodging' || type === 'hotel')) return null;
      for (const candidate of [body.place?.displayName?.text, body.place?.displayName,
        body.place?.name?.text, body.place?.name, body.place?.description]) {
        if (typeof candidate !== 'string' || !candidate.trim() || candidate.length > 160 ||
            candidate === query || candidate.startsWith('places/')) continue;
        const matched = exactCatalogueHotel(body.data, candidate, placeLocation);
        if (matched) return matched;
      }
      return null;
    } catch { return null; }
  };
  const first = await fetchCatalogue(lookupName, getNuiteeProviderLocale(locale));
  if (first || signal.aborted) return first;
  return fetchCatalogue(null, 'en');
}

/** Observed listing controls: priority, stars, distance sort and maximum distance. */
export function highlightNuiteeHotel(href: string, hotel: PropertyIdentity): string {
  const url = new URL(href);
  url.searchParams.set('name', hotel.name);
  url.searchParams.set('placeTypes', 'lodging,hotel_result');
  url.searchParams.set('searchHotelName', hotel.name);
  url.searchParams.set('highlightHotelId', hotel.id);
  url.searchParams.set('sorting', '6');
  url.searchParams.set('distance', hotel.resort ? '5' : '1');
  if (hotel.stars !== null) {
    url.searchParams.set('stars', hotel.stars === 5 ? '5' : String(hotel.stars) + ',' + String(hotel.stars + 1));
    if (hotel.stars === 5) url.searchParams.set('popularFilters', 'fiveStars');
  }
  if (hotel.resort && hotel.hotelTypeId) url.searchParams.set('hotelTypes', String(hotel.hotelTypeId));
  return url.toString();
}

/** Even when the catalogue cannot identify the exact property, retain local alternatives. */
export function nearbyNuiteeSearch(href: string): string {
  const url = new URL(href);
  url.searchParams.set('sorting', '6');
  url.searchParams.set('distance', '1');
  return url.toString();
}
