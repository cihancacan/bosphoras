import { handleNuiteeSearch } from '@/lib/travel/nuiteeSearchEndpoint';
import { isNuiteeBookingLive } from '@/lib/travel/nuiteeLaunch';
import { collectionReleased } from '@/lib/travel/collectionPresentation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
import { hotelEnginePreviewEnabled } from '@/lib/travel/hotelEnginePreviewGuard';
import { parseStay } from '@/lib/travel/hotelEngineStay';

export async function POST(request: Request) {
  if (!hotelEnginePreviewEnabled()) return handleNuiteeSearch(request);
  try {
    const raw = await request.text();
    if (raw.length > 4096) return Response.json({code:'INVALID_SEARCH'},{status:400});
    const v = JSON.parse(raw);
    const q = new URLSearchParams({ language: String(v.locale || ''), checkin: String(v.checkin || ''), checkout: String(v.checkout || ''), occupancies: JSON.stringify(v.rooms), currency:'EUR' });
    if (typeof v.hotelId === 'string') q.set('hotelId', v.hotelId);
    else if (typeof v.placeId === 'string' && typeof v.displayName === 'string') {
      q.set('placeId',v.placeId); q.set('name',v.displayName);
      if(request.headers.get('x-bosphoras-hotel-kind') === 'hotel') q.set('kind','hotel');
    }
    if (!parseStay(q)) return Response.json({code:'INVALID_SEARCH'},{status:400});
    return Response.json({url:'/travel/search?'+q.toString()},{headers:{'Cache-Control':'no-store'}});
  } catch { return Response.json({code:'INVALID_SEARCH'},{status:400}); }
}

export function HEAD() {
  const ready = (process.env.VERCEL_ENV === 'preview' || collectionReleased) && isNuiteeBookingLive();
  return new Response(null, { status: ready ? 204 : 404, headers: { 'Cache-Control': 'no-store' } });
}
