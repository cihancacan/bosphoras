import { NextResponse } from 'next/server';
import comparisonSnapshot from '@/data/travel/bosAlgoSelectQuotes.json';
import publicRateSnapshot from '@/data/travel/bosAlgoSelectPublicRates.json';
import hotels from '@/data/travel/bosAlgoSelectHotels.json';
import { selectBosAlgoComparisons } from '@/lib/travel/bosAlgoCompare';
import { selectBosAlgoPublicRates } from '@/lib/travel/bosAlgoPublicRates';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export function GET() {
  if (process.env.VERCEL_ENV !== 'preview' && process.env.NODE_ENV !== 'development') {
    return new Response(null, { status: 404 });
  }
  const ids = hotels.flatMap(hotel => hotel.hotelId ? [hotel.hotelId] : []);
  const now = Date.now();
  return NextResponse.json({
    comparisons: selectBosAlgoComparisons(comparisonSnapshot, ids, now),
    publicRates: selectBosAlgoPublicRates(publicRateSnapshot, ids, now),
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}
