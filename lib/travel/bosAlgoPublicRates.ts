import { z } from 'zod';

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().startsWith(value);
});
const batchSchema = z.object({
  source: z.literal('booking.bosphoras.com'),
  checkin: day,
  checkout: day,
  currency: z.literal('EUR'),
  adults: z.literal(2),
  displayUntil: z.string().datetime(),
  rates: z.array(z.object({
    hotelId: z.string().regex(/^lp[a-z0-9]+$/),
    room: z.string().trim().min(1),
    board: z.enum(['roomOnly', 'breakfast']),
    freeCancellationBefore: day.nullable(),
    shownStayEuros: z.number().int().positive().max(1000000),
    additionalFeesEuros: z.number().int().nonnegative().max(1000000),
    referenceNightlyEuros: z.number().positive().finite().optional(),
    referenceEvidence: z.string().min(20).optional(),
    checkedAt: z.string().datetime(),
  })),
});

const oneDay = 24 * 60 * 60 * 1000;

export type BosAlgoPublicRate = {
  hotelId: string;
  checkin: string;
  checkout: string;
  currency: string;
  adults: number;
  childrenAges: number[];
  occupancies?: import('./bosAlgoManualStay').OfferOccupancy[];
  room: string;
  board: 'roomOnly' | 'breakfast' | 'unknown';
  freeCancellationBefore: string | null;
  stayTotalMinor: number;
  additionalFeesMinor: number;
  referenceNightlyMinor?: number;
  checkedAt: string;
  expiresAt: string;
  referenceTotalMinor?: number;
  promotion?: {key:string;label:string;color:string;lockedUntil?:string;labels?:Partial<import('./bosAlgoPromotions').CustomPromotionLabels>};
  conditions?: string;
  manual?: boolean;
  competitors?: import('./bosAlgoManualComparison').ManualCompetitor[];
};

/** Dated observations from the public Bosphoras booking page, with a weekly display limit. */
export function selectBosAlgoPublicRates(input: unknown, hotelIds: string[], now = Date.now()): BosAlgoPublicRate[] {
  const parsed = batchSchema.safeParse(input);
  if (!parsed.success || !Number.isFinite(now)) return [];
  const { checkin, checkout, currency, adults, displayUntil, rates } = parsed.data;
  const arrival = Date.parse(checkin);
  const departure = Date.parse(checkout);
  if (arrival <= now || departure - arrival !== 3 * oneDay || new Date(arrival).getUTCDay() !== 4) return [];

  return hotelIds.flatMap(hotelId => {
    const matching = rates.filter(rate => rate.hotelId === hotelId);
    if (matching.length !== 1) return [];
    const rate = matching[0];
    const observed = Date.parse(rate.checkedAt);
    const cutoff = rate.freeCancellationBefore ? Date.parse(rate.freeCancellationBefore) : Infinity;
    const expires = Math.min(Date.parse(displayUntil), observed + 7 * oneDay, arrival, cutoff);
    if (observed > now || expires <= now) return [];

    return [{
      hotelId, checkin, checkout, currency, adults, childrenAges: [],
      room: rate.room, board: rate.board, freeCancellationBefore: rate.freeCancellationBefore,
      stayTotalMinor: (rate.shownStayEuros + rate.additionalFeesEuros) * 100,
      additionalFeesMinor: rate.additionalFeesEuros * 100,
      ...(rate.referenceNightlyEuros && rate.referenceEvidence && rate.referenceNightlyEuros > (rate.shownStayEuros + rate.additionalFeesEuros) / 3
        ? { referenceNightlyMinor: rate.referenceNightlyEuros * 100 } : {}),
      checkedAt: rate.checkedAt, expiresAt: new Date(expires).toISOString(),
    }];
  });
}
