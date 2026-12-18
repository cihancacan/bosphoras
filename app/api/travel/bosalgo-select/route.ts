import { NextRequest, NextResponse } from 'next/server';
import { loadBosAlgoSelection } from '@/lib/travel/bosAlgoSelectionServer';
import { bosAlgoCurrencies, convertBosAlgoMinor, suggestedBosAlgoCurrency } from '@/lib/travel/bosAlgoCurrency';
import { bosAlgoExchange } from '@/lib/travel/bosAlgoExchange';
import { loadBosAlgoManualRates } from '@/lib/travel/bosAlgoManualRates';
import { isBosAlgoSelectEnabled } from '@/lib/travel/bosAlgoSelectLaunch';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  if (!isBosAlgoSelectEnabled()) return new Response(null, { status: 404 });
  const hotels=await loadBosAlgoSelection().catch(()=>null);
  if(!hotels)return NextResponse.json({error:'Hotel selection unavailable'},{status:503,headers:{'Cache-Control':'no-store'}});
  const ids = hotels.map(hotel=>hotel.hotelId);
  const now = Date.now();
  const requested = request.nextUrl.searchParams.get('currency');
  const language = request.nextUrl.searchParams.get('language') || 'fr';
  const preferred = requested && bosAlgoCurrencies.includes(requested) ? requested : suggestedBosAlgoCurrency(request.headers.get('x-vercel-ip-country'), language);
  const [exchange,reviewedRates]=await Promise.all([bosAlgoExchange(now),loadBosAlgoManualRates(ids,now)]);
  const currencies = exchange ? bosAlgoCurrencies.filter(code => exchange.rates[code]) : ['EUR'];
  const currency = currencies.includes(preferred) ? preferred : 'EUR';
  const convert = (amount: number, from: string) => convertBosAlgoMinor(amount, from, currency, exchange?.rates || {EUR:1});
  const expiry = (original: string) => currency !== 'EUR' && exchange ? new Date(Math.min(Date.parse(original), Date.parse(exchange.expiresAt))).toISOString() : original;
  const publicRates = reviewedRates.map(rate => ({
    ...rate, currency, stayTotalMinor: convert(rate.stayTotalMinor, rate.currency),
    additionalFeesMinor: convert(rate.additionalFeesMinor, rate.currency),
    competitors: rate.competitors?.map(offer=>({...offer,totalMinor:convert(offer.totalMinor,rate.currency)})),
    referenceTotalMinor: rate.referenceTotalMinor ? convert(rate.referenceTotalMinor,rate.currency) : undefined,
    referenceNightlyMinor: rate.referenceTotalMinor ? Math.round(convert(rate.referenceTotalMinor,rate.currency)/3) : rate.referenceNightlyMinor ? convert(rate.referenceNightlyMinor, rate.currency) : undefined,
    expiresAt: expiry(rate.expiresAt),
  }));
  const comparisons:never[]=[];
  return NextResponse.json({ hotels, comparisons, publicRates, currency, currencies,
    stay: null,
    exchange: currency !== 'EUR' && exchange ? {updatedAt:exchange.updatedAt,expiresAt:exchange.expiresAt,base:'EUR'} : null,
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}
