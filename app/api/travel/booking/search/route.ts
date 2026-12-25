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
    const declaredLength=Number(request.headers.get('content-length')||0);
    if(declaredLength>4096)return Response.json({code:'INVALID_SEARCH'},{status:413});
    if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return Response.json({code:'INVALID_SEARCH'},{status:415});
    // Bound actual bytes before decoding; content-length is not trusted.
    if(!request.body)return Response.json({code:'INVALID_SEARCH'},{status:400});
    const reader=request.body.getReader();const chunks:Uint8Array[]=[];let size=0;
    try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>4096){await reader.cancel();return Response.json({code:'INVALID_SEARCH'},{status:413});}chunks.push(value);}}finally{reader.releaseLock();}
    const raw=new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks));
    const v = JSON.parse(raw);
    if(!v||typeof v!=='object'||Array.isArray(v))return Response.json({code:'INVALID_SEARCH'},{status:400});
    const q = new URLSearchParams({ language: String(v.locale || ''), checkin: String(v.checkin || ''), checkout: String(v.checkout || ''), occupancies: JSON.stringify(v.rooms), currency:request.headers.get('x-bosphoras-currency')||'EUR' });
    const nationality=request.headers.get('x-bosphoras-nationality')||'';if(/^[A-Z]{2}$/.test(nationality))q.set('nationality',nationality);
    if (typeof v.hotelId === 'string') {q.set('hotelId', v.hotelId);const rawContext=request.headers.get('x-bosphoras-place-context')||'';if(rawContext.length<1800){try{const c=JSON.parse(decodeURIComponent(rawContext));if(typeof c.placeId==='string'&&/^[a-zA-Z0-9_-]{1,255}$/.test(c.placeId)&&typeof c.name==='string'&&c.name.length<=200){if(!/^lp[a-zA-Z0-9]{1,40}$/.test(c.placeId))q.set('placeId',c.placeId);q.set('name',c.name);q.set('kind','hotel');}}catch{}}}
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

