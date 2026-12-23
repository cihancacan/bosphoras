import 'server-only';
import { headers } from 'next/headers';
import { suggestedBosAlgoCurrency } from '@/lib/travel/bosAlgoCurrency';
import { bosAlgoExchange } from '@/lib/travel/bosAlgoExchange';

const annualUsd = 99;
const fixed: Record<string, number> = {
  USD: annualUsd, EUR: 89, GBP: 75, TRY: 4999, AED: 359, SAR: 359,
  QAR: 359, CAD: 139, CHF: 89,
};

export type ClubPrice = { currency: string; amount: number };

export async function clubPrice(): Promise<ClubPrice> {
  // Country detection uses the same trusted Vercel geolocation header as Travel.
  // Language is deliberately not used to infer the country.
  const country = headers().get('x-vercel-ip-country')?.trim().toUpperCase() || '';
  const currency = /^[A-Z]{2}$/.test(country) && !['XX','ZZ','EU','AP'].includes(country)
    ? suggestedBosAlgoCurrency(country, 'en-US') : 'USD';
  if (fixed[currency] !== undefined) return { currency, amount: fixed[currency] };
  const fx = await bosAlgoExchange();
  if (!fx || !(fx.rates.USD > 0) || !(fx.rates[currency] > 0)) return { currency:'USD', amount:annualUsd };
  const converted = annualUsd * fx.rates[currency] / fx.rates.USD;
  if (!Number.isFinite(converted) || converted < 1) return { currency:'USD', amount:annualUsd };
  // Use a stable local psychological ending without exceeding the reference conversion.
  const unit = converted >= 1000 ? 100 : converted >= 100 ? 10 : converted >= 20 ? 5 : 1;
  const amount = Math.max(1, Math.floor((converted + 1) / unit) * unit - 1);
  return { currency, amount };
}

export function formatClubPrice(price: ClubPrice, locale='fr-FR') {
  return new Intl.NumberFormat(locale, {
    style:'currency',currency:price.currency,currencyDisplay:'symbol',
    minimumFractionDigits:0,maximumFractionDigits:0,
  }).format(price.amount);
}
