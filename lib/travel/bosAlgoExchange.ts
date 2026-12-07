import { bosAlgoCurrencies } from './bosAlgoCurrency';

/** Daily reference conversion, server cached. Never return the provider's raw rate table. */
export async function bosAlgoExchange(now = Date.now()) {
  try {
    const response = await fetch('https://open.er-api.com/v6/latest/EUR', {
      next: {revalidate: 3600}, signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    const updated = Number(data.time_last_update_unix) * 1000;
    if (data.result !== 'success' || data.base_code !== 'EUR' || !Number.isFinite(updated) || updated > now || now - updated >= 48 * 3600000 || data.rates?.EUR !== 1) return null;
    const rates: Record<string,number> = {};
    for (const currency of bosAlgoCurrencies) {
      const rate = data.rates[currency];
      if (typeof rate === 'number' && Number.isFinite(rate) && rate > 0) rates[currency] = rate;
    }
    return { rates, updatedAt: new Date(updated).toISOString(), expiresAt: new Date(updated + 48 * 3600000).toISOString() };
  } catch { return null; }
}
