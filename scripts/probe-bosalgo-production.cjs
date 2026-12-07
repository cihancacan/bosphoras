/** One bounded, read-only check with the existing runner secret. Do not log raw offers. */
'use strict';

const hotels = require('../data/travel/bosAlgoSelectHotels.json');
const key = process.env.NUITEE_API_KEY;
const base = 'https://api.liteapi.travel/v3.0';
const checkedAt = new Date().toISOString();

async function request(path, body) {
  const response = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'X-API-Key': key, Accept: 'application/json', ...(body ? {'Content-Type': 'application/json'} : {}) },
    ...(body ? {body: JSON.stringify(body)} : {}),
    signal: AbortSignal.timeout(22000),
  });
  return {status: response.status, data: response.ok ? (await response.json()).data : null};
}

async function main() {
  if (!key) throw new Error('Server credential unavailable');
  const photoNames = new Set(['marina-bay-sands','atlantis-the-royal','beverly-hills-hotel','rixos-tersane-istanbul']);
  const photos = [];
  for (const hotel of hotels.filter(x => photoNames.has(x.key))) {
    const detail = await request('/data/hotel?hotelId=' + hotel.hotelId + '&language=en');
    const images = Array.isArray(detail.data?.hotelImages) ? detail.data.hotelImages : [];
    const candidates = images.flatMap(img => {
      const tags = [img.caption, img.category, img.imageDescription, img.description, img.name, img.type].filter(x => typeof x === 'string').join(' ');
      const url = img.url ?? img.urlHd;
      if (typeof url !== 'string' || !/^https:\/\/nuitee-hotels\.b-cdn\.net\//i.test(url)) return [];
      return [{url, tags: tags.slice(0,100)}];
    });
    const selected = candidates.filter(img => /exterior|facade|building|facade|front|architecture/i.test(img.tags));
    photos.push({hotel: hotel.key, status: detail.status, photos: (selected.length ? selected : candidates).slice(0,6), fields: Object.keys(images[0] ?? {})});
  }

  const quote = await request('/hotels/rates', {
    hotelIds: hotels.map(x => x.hotelId), checkin: '2026-12-21', checkout: '2026-12-23',
    currency: 'EUR', guestNationality: 'FR', occupancies: [{adults:2}],
    maxRatesPerHotel: 4, timeout: 12,
  });
  const rates = (Array.isArray(quote.data) ? quote.data : []).map(hotel => {
    const offers = Array.isArray(hotel.roomTypes) ? hotel.roomTypes : [];
    return {hotelId: hotel.hotelId, offers: offers.length, summaries: offers.slice(0,2).map(offer => {
      const rate = offer.rates?.[0] ?? {};
      const retail = rate.retailRate ?? {};
      const total = offer.offerRetailRate?.find?.(x => x.currency === 'EUR')?.amount ?? retail.total?.find?.(x => x.currency === 'EUR')?.amount;
      const floor = (offer.suggestedSellingPrice ?? retail.suggestedSellingPrice)?.find?.(x => x.currency === 'EUR')?.amount;
      return {
        type: offer.rateType ?? rate.rateType ?? null,
        guestLevel: rate.guestLevel ?? null,
        membership: offer.loyaltyMembershipIdRequired ?? rate.loyaltyMembershipIdRequired ?? null,
        boardType: rate.boardType,
        knownFloor: Number.isFinite(floor),
        atOrAboveFloor: Number.isFinite(total) && Number.isFinite(floor) && total >= floor,
        explicitPublicFlag: [offer.publicDisplayPermitted, rate.publicDisplayPermitted].find(x => typeof x === 'boolean') ?? null,
        rateFields: Object.keys(rate),
      };
    })};
  });
  console.log('BOSALGO_PRODUCTION_CHECK=' + JSON.stringify({checkedAt, photos, http:quote.status, rates}));
}

main().catch(() => { console.error('Production check failed without exposing credentials or provider data.'); process.exitCode = 1; });
