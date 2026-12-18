'use client';

import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { travelSupportPhones } from '@/lib/travel/supportContacts';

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
  const label = country === 'GB' ? 'UK' : country;
  if (!label) return null;
  return <span aria-hidden="true" className="pointer-events-none absolute left-[99%] -top-[3px] md:top-0 z-[4] whitespace-nowrap font-sans text-[14px] font-medium leading-none tracking-[0.06em] text-[#9E0B43] supports-[background-clip:text]:bg-[linear-gradient(180deg,#B33B68_0%,#9E0B43_48%,#830D39_100%)] supports-[background-clip:text]:bg-clip-text supports-[background-clip:text]:text-transparent">{label}</span>;
}

export function TravelMarketPhone() {
  const country = useTravelMarket();
  const contact = country ? travelSupportPhones[country] : undefined;
  if (!contact) return null;
  const isWhatsApp = country === 'TR';
  return <a href={contact.href} dir="ltr" aria-label={isWhatsApp ? `WhatsApp ${contact.number}` : undefined} className={`mt-1 inline-flex min-h-7 items-center justify-center gap-1 rounded px-1 text-center text-sm font-semibold leading-tight tabular-nums hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BF0D51] sm:text-base ${isWhatsApp ? 'text-[#16794b]' : 'text-[#576b77]'}`}>{isWhatsApp && <MessageCircle size={15} className="shrink-0" aria-hidden="true"/>}{contact.number}</a>;
}

// Show the local Bosphoras WhatsApp first in the support card only for visitors in Türkiye.
// The official international booking support numbers remain available as fallbacks.
export function TravelTurkeyWhatsApp({ className }: { className: string }) {
  const country = useTravelMarket();
  const contact = travelSupportPhones.TR;
  if (country !== 'TR' || !contact) return null;
  return <a href={contact.href} className={className + ' gap-2'} aria-label={`WhatsApp ${contact.number}`}><MessageCircle size={16} className="shrink-0 text-[#16794b]" aria-hidden="true"/><span dir="ltr">WhatsApp {contact.number}</span></a>;
}
