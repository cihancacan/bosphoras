'use client';

import { useEffect, useState } from 'react';
import { travelSupportPhones } from '@/lib/travel/supportContacts';

const marketLabels: Readonly<Record<string, string>> = { GB: 'UK', US: 'US', FR: 'FR', TR: 'TR', AE: 'AE' };
let marketRequest: Promise<string | null> | undefined;

function readMarket() {
  if (!marketRequest) {
    marketRequest = fetch('/api/travel/market', { cache: 'no-store', credentials: 'omit' })
      .then(async response => {
        if (!response.ok) throw new Error('Travel market unavailable');
        const data = await response.json();
        return typeof data.country === 'string' && /^[A-Z]{2}$/.test(data.country) ? data.country : null;
      })
      .catch(() => { marketRequest = undefined; return null; });
  }
  return marketRequest;
}

function useTravelMarket() {
  const [country, setCountry] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    void readMarket().then(value => { if (active) setCountry(value); });
    return () => { active = false; };
  }, []);
  return country;
}

export function TravelMarketCode() {
  const country = useTravelMarket();
  const label = country ? marketLabels[country] : undefined;
  if (!label) return null;
  return <span aria-hidden="true" className="pointer-events-none absolute left-full top-[11.48%] ml-[2px] z-[4] whitespace-nowrap font-sans text-[18px] font-medium leading-none tracking-[0.06em] text-[#777777]">{label}</span>;
}

export function TravelMarketPhone() {
  const country = useTravelMarket();
  const contact = country ? travelSupportPhones[country] : undefined;
  if (!contact) return null;
  return <a href={contact.href} dir="ltr" className="mt-1 inline-flex min-h-7 items-center justify-center rounded px-1 text-center text-xs font-semibold leading-tight text-[#576b77] tabular-nums hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BF0D51] sm:text-[13px]">{contact.number}</a>;
}
