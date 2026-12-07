import { z } from 'zod';
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s=>Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s);
const text = z.string().trim().min(1);
const source = z.enum(['bosphoras','booking','expedia','hotels']);
const authorization = z.object({ source, evidence: text, expiresAt: z.string().datetime() });
const quote = z.object({
  hotelId: z.string().regex(/^lp[a-zA-Z0-9]+$/), source,
  checkin: date, checkout: date, currency: z.enum(['EUR','USD','GBP','CHF','AED','TRY','SAR','QAR','CNY','RUB','SGD','JPY','AUD','CAD','INR','KWD']),
  nationality: z.string().regex(/^[A-Z]{2}$/), market: text,
  occupancies: z.array(z.object({ adults: z.number().int().min(1), childrenAges: z.array(z.number().int().min(0).max(17)) })).length(1),
  // Supplier-backed exact room mapping, never fuzzy equality of room names.
  roomId: text, roomLabel: text, bed: text, view: text, board: text,
  cancellation: z.object({ complete: z.literal(true), refundable: z.boolean(), penalties: z.array(z.object({ from: z.string().datetime(), amountMinor: z.number().int().nonnegative() })).min(1) }),
  paymentTerms: text, allMandatoryTaxesAndFeesIncluded: z.literal(true),
  totalMinor: z.number().int().positive().safe(), publicSellingFloorMinor: z.number().int().positive().safe(),
  publicDisplayPermitted: z.literal(true), rateType: z.literal('standard'),
  fetchedAt: z.string().datetime(), expiresAt: z.string().datetime(), evidence: text,
});
const snapshot = z.object({ authorizations: z.array(authorization), quotes: z.array(quote) });
export type BosAlgoQuote = z.infer<typeof quote>;
export type BosAlgoComparison = {
 hotelId: string; currency: string; checkin: string; checkout: string; adults: number; childrenAges: number[];
 room: string; board: string; refundable: boolean; cancellation: BosAlgoQuote['cancellation']; paymentTerms: string; nationality: string; market: string;
 bosphorasMinor: number; competitorMinor: number; savingMinor: number; source: 'booking'|'expedia'|'hotels'; competitors: {source:'booking'|'expedia'|'hotels';totalMinor:number}[]; checkedAt: string; expiresAt: string;
};
const maxAge = 15 * 60 * 1000;
function signature(q: BosAlgoQuote) {
 return JSON.stringify([q.hotelId,q.checkin,q.checkout,q.currency,q.nationality,q.market,
  q.occupancies,q.roomId,q.bed,q.view,q.board,q.cancellation,q.paymentTerms]);
}
/** Fail closed. Hotel-level SSP and Price Index observations cannot satisfy this schema. */
export function selectBosAlgoComparisons(input: unknown, allowedHotelIds: string[], now=Date.now()): BosAlgoComparison[] {
 const parsed = snapshot.safeParse(input);
 if (!parsed.success || !Number.isFinite(now)) return [];
 const { quotes, authorizations } = parsed.data;
 const valid = quotes.filter(q=>allowedHotelIds.includes(q.hotelId) &&
  authorizations.some(a=>a.source===q.source && Date.parse(a.expiresAt)>now) &&
  Date.parse(q.checkin)>now && Date.parse(q.checkout)>Date.parse(q.checkin) &&
  Date.parse(q.fetchedAt)<=now && now-Date.parse(q.fetchedAt)<=maxAge && Date.parse(q.expiresAt)>now &&
  Date.parse(q.expiresAt)>Date.parse(q.fetchedAt) && q.totalMinor>=q.publicSellingFloorMinor);
 return allowedHotelIds.flatMap(hotelId=>{
  const pairs=valid.filter(q=>q.hotelId===hotelId&&q.source==='bosphoras').flatMap(own=>
   valid.filter(other=>other.source!=='bosphoras'&&signature(other)===signature(own)&&
    Math.abs(Date.parse(other.fetchedAt)-Date.parse(own.fetchedAt))<=5*60*1000).map(other=>({own,other})));
  // Compare the lowest eligible public competitor, even when it is cheaper than Bosphoras.
  pairs.sort((a,b)=>a.other.totalMinor-b.other.totalMinor||a.own.totalMinor-b.own.totalMinor);
  const pair=pairs[0];if(!pair)return [];
  const {own,other}=pair;
  const matching = pairs.filter(candidate => candidate.own === own);
  const alternatives = [...new Map(matching.slice().reverse().map(({other}) => [other.source, other])).values()]
    .sort((first, second) => first.totalMinor - second.totalMinor);
  const compared = [own, ...alternatives];
  return [{hotelId,currency:own.currency,checkin:own.checkin,checkout:own.checkout,
   adults:own.occupancies[0].adults,childrenAges:own.occupancies[0].childrenAges,
   room:own.roomLabel,board:own.board,refundable:own.cancellation.refundable,cancellation:own.cancellation,paymentTerms:own.paymentTerms,nationality:own.nationality,market:own.market,
   bosphorasMinor:own.totalMinor,competitorMinor:other.totalMinor,savingMinor:Math.max(0,other.totalMinor-own.totalMinor),source:other.source as BosAlgoComparison['source'],
   competitors: alternatives.map(rate => ({source: rate.source as BosAlgoComparison['source'], totalMinor:rate.totalMinor})),
   checkedAt:new Date(Math.min(...compared.map(rate => Date.parse(rate.fetchedAt)))).toISOString(),
   expiresAt:new Date(Math.min(...compared.flatMap(rate => [Date.parse(rate.expiresAt), Date.parse(rate.fetchedAt)+maxAge]),
    ...authorizations.filter(a=>compared.some(rate=>a.source===rate.source)).map(a=>Date.parse(a.expiresAt)))).toISOString()}];
 });
}
