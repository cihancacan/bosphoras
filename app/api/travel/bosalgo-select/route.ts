import { NextResponse } from 'next/server';
import snapshot from '@/data/travel/bosAlgoSelectQuotes.json';
import hotels from '@/data/travel/bosAlgoSelectHotels.json';
import { selectBosAlgoComparisons } from '@/lib/travel/bosAlgoCompare';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
/** Only reviewed server data enters the gate; clients cannot submit quotes or authorizations.
 * No supplier API call on page views, polling, or recurring paid refresh. */
export function GET() {
 if (process.env.VERCEL_ENV !== 'preview' && process.env.NODE_ENV !== 'development') return new Response(null,{status:404});
 const ids=hotels.flatMap(h=>h.hotelId?[h.hotelId]:[]);
 return NextResponse.json({comparisons:selectBosAlgoComparisons(snapshot,ids)}, {headers:{'Cache-Control':'private, no-store'}});
}
