import type { Metadata } from 'next';
import ClubAccount from '../ClubAccount';
import ClubShell,{resolveClubLocale} from '../ClubShell';
import { clubPublicConfig } from '@/lib/club/server';
import {clubCheckoutEnabled} from '@/lib/club/stripe';
import {clubPrice,formatClubPrice} from '../pricing';
import {clubNormalizeCountry} from '@/lib/club/marketPricing';
import {clubPricingLabels} from '../pricingLabels';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Mon espace Club | Bosphoras',robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams?:{lang?:string|string[];billingCountry?:string}}){const locale=resolveClubLocale(searchParams?.lang);const selected=clubNormalizeCountry(typeof searchParams?.billingCountry==='string'?searchParams.billingCountry:undefined);const price=await clubPrice(selected??undefined);return <ClubShell locale={locale} path="/club/dashboard"><ClubAccount config={await clubPublicConfig()} activate={false} locale={locale} billingCountry={price.country} checkout={(await clubCheckoutEnabled(price))?{...price,label:formatClubPrice(price,locale)+' '+clubPricingLabels(locale)[price.taxBehavior]}:undefined}/></ClubShell>;}
