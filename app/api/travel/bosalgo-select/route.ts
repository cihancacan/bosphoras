import { NextRequest, NextResponse } from 'next/server';
import comparisonSnapshot from '@/data/travel/bosAlgoSelectQuotes.json';
import publicRateSnapshot from '@/data/travel/bosAlgoSelectPublicRates.json';
import { loadBosAlgoSelection } from '@/lib/travel/bosAlgoSelectionServer';
import { selectBosAlgoComparisons } from '@/lib/travel/bosAlgoCompare';
import { selectBosAlgoPublicRates } from '@/lib/travel/bosAlgoPublicRates';
import { bosAlgoCurrencies, convertBosAlgoMinor, suggestedBosAlgoCurrency } from '@/lib/travel/bosAlgoCurrency';
import { bosAlgoExchange } from '@/lib/travel/bosAlgoExchange';
import { bosAlgoRateWindow, loadBosAlgoRateFeed } from '@/lib/travel/bosAlgoRateFeed';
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
  const [exchange, feed, manual] = await Promise.all([bosAlgoExchange(now), loadBosAlgoRateFeed(now), loadBosAlgoManualRates(ids, now)]);
  const usesFeed = Boolean(process.env.BOSALGO_VERIFIED_RATE_FEED_URL);
  const {checkin, checkout, nextRefresh} = bosAlgoRateWindow(now);
  const matchesStay = (rate: {checkin:string; checkout:string; adults:number; childrenAges:number[]}) =>
    rate.checkin === checkin && rate.checkout === checkout && rate.adults === 2 && rate.childrenAges.length === 0;
  const automaticRates = selectBosAlgoPublicRates(usesFeed ? feed?.publicRates : publicRateSnapshot, ids, now)
    .filter(rate => matchesStay(rate) && (!usesFeed || Date.parse(rate.checkedAt) >= nextRefresh - 86_400_000));
  const manualIds = new Set(manual.map(rate=>rate.hotelId));
  const reviewedRates = [...manual,...automaticRates.filter(rate=>!manualIds.has(rate.hotelId))];
  const reviewedComparisons = process.env.VERCEL_ENV === 'production'
    ? []
    : selectBosAlgoComparisons(usesFeed ? feed?.comparisons : comparisonSnapshot, ids, now).filter(matchesStay).filter(rate=>!manualIds.has(rate.hotelId));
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
    expiresAt: expiry(usesFeed && !rate.manual ? new Date(Math.min(Date.parse(rate.expiresAt), nextRefresh)).toISOString() : rate.expiresAt),
  }));
  const comparisons = reviewedComparisons.filter(rate => currencies.includes(rate.currency)).map(rate => {
    const bosphorasMinor = convert(rate.bosphorasMinor, rate.currency);
    const competitorMinor = convert(rate.competitorMinor, rate.currency);
    return {...rate, currency, bosphorasMinor, competitorMinor,
      competitors: rate.competitors.map(offer => ({...offer, totalMinor: convert(offer.totalMinor, rate.currency)})),
      savingMinor: Math.max(0, competitorMinor - bosphorasMinor),
      cancellation:{...rate.cancellation,penalties:rate.cancellation.penalties.map(penalty=>({...penalty,amountMinor:convert(penalty.amountMinor,rate.currency)}))},expiresAt:expiry(rate.expiresAt)};
  });
  return NextResponse.json({ hotels, comparisons, publicRates, currency, currencies,
    stay: {checkin, checkout, adults: 2, childrenAges: [], nights: 3},
    exchange: currency !== 'EUR' && exchange ? {updatedAt:exchange.updatedAt,expiresAt:exchange.expiresAt,base:'EUR'} : null,
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}
