import { NextRequest, NextResponse } from 'next/server';
import comparisonSnapshot from '@/data/travel/bosAlgoSelectQuotes.json';
import publicRateSnapshot from '@/data/travel/bosAlgoSelectPublicRates.json';
import hotels from '@/data/travel/bosAlgoSelectHotels.json';
import { selectBosAlgoComparisons } from '@/lib/travel/bosAlgoCompare';
import { selectBosAlgoPublicRates } from '@/lib/travel/bosAlgoPublicRates';
import { bosAlgoCurrencies, convertBosAlgoMinor, suggestedBosAlgoCurrency } from '@/lib/travel/bosAlgoCurrency';
import { bosAlgoExchange } from '@/lib/travel/bosAlgoExchange';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  if (process.env.VERCEL_ENV !== 'preview' && process.env.NODE_ENV !== 'development') return new Response(null, { status: 404 });
  const ids = hotels.flatMap(hotel => hotel.hotelId ? [hotel.hotelId] : []);
  const now = Date.now();
  const requested = request.nextUrl.searchParams.get('currency');
  const language = request.nextUrl.searchParams.get('language') || 'fr';
  const preferred = requested && bosAlgoCurrencies.includes(requested) ? requested : suggestedBosAlgoCurrency(request.headers.get('x-vercel-ip-country'), language);
  const exchange = await bosAlgoExchange(now);
  const currencies = exchange ? bosAlgoCurrencies.filter(code => exchange.rates[code]) : ['EUR'];
  const currency = currencies.includes(preferred) ? preferred : 'EUR';
  const convert = (amount: number, from: string) => convertBosAlgoMinor(amount, from, currency, exchange?.rates || {EUR:1});
  const expiry = (original: string) => currency !== 'EUR' && exchange ? new Date(Math.min(Date.parse(original), Date.parse(exchange.expiresAt))).toISOString() : original;
  const publicRates = selectBosAlgoPublicRates(publicRateSnapshot, ids, now).map(rate => ({
    ...rate, currency, stayTotalMinor: convert(rate.stayTotalMinor, rate.currency),
    additionalFeesMinor: convert(rate.additionalFeesMinor, rate.currency),
    referenceNightlyMinor: rate.referenceNightlyMinor ? convert(rate.referenceNightlyMinor, rate.currency) : undefined,
    expiresAt: expiry(rate.expiresAt),
  }));
  const comparisons = selectBosAlgoComparisons(comparisonSnapshot, ids, now).filter(rate => currencies.includes(rate.currency)).map(rate => {
    const bosphorasMinor = convert(rate.bosphorasMinor, rate.currency);
    const competitorMinor = convert(rate.competitorMinor, rate.currency);
    return {...rate, currency, bosphorasMinor, competitorMinor, savingMinor: Math.max(0, competitorMinor - bosphorasMinor),
      cancellation:{...rate.cancellation,penalties:rate.cancellation.penalties.map(penalty=>({...penalty,amountMinor:convert(penalty.amountMinor,rate.currency)}))},expiresAt:expiry(rate.expiresAt)};
  });
  return NextResponse.json({ comparisons, publicRates, currency, currencies,
    exchange: currency !== 'EUR' && exchange ? {updatedAt:exchange.updatedAt,expiresAt:exchange.expiresAt,base:'EUR'} : null,
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}
