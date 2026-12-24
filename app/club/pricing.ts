import 'server-only';
import {headers} from 'next/headers';
import {unstable_cache} from 'next/cache';
import {clubStripe} from '@/lib/club/stripe';
import {clubLocalCurrency,clubFixedPrices,clubMarketQuote,clubNormalizeCountry,type Money} from '@/lib/club/marketPricing';

// Reference exchange API supports many more currencies than the Travel search currency selector.
const readClubExchange=unstable_cache(async()=>{
 try{
  const response=await fetch('https://open.er-api.com/v6/latest/EUR',{next:{revalidate:3600},signal:AbortSignal.timeout(6000)});
  if(!response.ok)return null;
  const data=await response.json(),now=Date.now(),updated=Number(data.time_last_update_unix)*1000;
  if(data.result!=='success'||data.base_code!=='EUR'||!Number.isFinite(updated)||updated>now||now-updated>=48*3600000||data.rates?.EUR!==1)return null;
  const rates:Record<string,number>={};
  for(const [currency,rate] of Object.entries(data.rates??{}))if(/^[A-Z]{3}$/.test(currency)&&typeof rate==='number'&&Number.isFinite(rate)&&rate>0)rates[currency]=rate;
  return {rates,updated};
 }catch{return null;}
},['club-global-reference-fx-v1'],{revalidate:3600});

// Country Specs is read-only. If the restricted key cannot read it, the page uses the
// documented candidate currencies; sales must independently verify real account support.
const readClubStripeCurrencies=unstable_cache(async(mode:string)=>{
 try{
  const pay=clubStripe();if(!pay||pay.mode!==mode)return null;
  const spec=await pay.stripe.countrySpecs.retrieve('FR');
  if(spec.id!=='FR'||!Array.isArray(spec.supported_payment_currencies))return null;
  return spec.supported_payment_currencies.filter(x=>/^[a-z]{3}$/.test(x)).map(x=>x.toUpperCase());
 }catch{return null;}
},['club-stripe-fr-presentment-v1'],{revalidate:86400});

export type ClubPrice=Money;
export async function clubPrice(billingCountry?:string){
 const country=billingCountry!==undefined?clubNormalizeCountry(billingCountry):headers().get('x-vercel-ip-country');
 const local=clubLocalCurrency(country);
 const [exchange,supportedList]=await Promise.all([
  Object.hasOwn(clubFixedPrices,local)?Promise.resolve(null):readClubExchange(),
  readClubStripeCurrencies(process.env.VERCEL_ENV??''),
 ]);
 const rates=exchange&&Date.now()-exchange.updated<48*3600000?exchange.rates:null;
 return clubMarketQuote(country,rates,supportedList?new Set(supportedList):null);
}
export function formatClubPrice(price:ClubPrice,locale='fr-FR'){
 return new Intl.NumberFormat(locale,{style:'currency',currency:price.currency,currencyDisplay:'symbol',minimumFractionDigits:0,maximumFractionDigits:0}).format(price.amount);
}
