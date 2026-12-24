import {clubCountryCurrencies} from './countryCurrencies';

export type Money={currency:string;amount:number};
export type ClubMarketQuote=Money & {
 country:string|null; localCurrency:string; taxBehavior:'inclusive'|'exclusive';
 rateSource:'fixed'|'exchange'|'fallback'; localEquivalent?:Money; currencyVerified:boolean;
};
export const annualClubUsd=99;
export const clubFixedPrices:Readonly<Record<string,number>>=Object.freeze({
 USD:annualClubUsd,EUR:89,GBP:75,TRY:4999,AED:359,SAR:359,QAR:359,CAD:139,CHF:89,
});
// Publicly documented Stripe presentment candidates; live Country Specs takes precedence.
// https://docs.stripe.com/currencies and https://support.stripe.com/questions/stripe-en-france
// This is a provisional display allowlist, not evidence of an individual account's payment capability.
export const clubCurrencyCandidates=new Set('AED AFN ALL AMD AOA ARS AUD AWG AZN BAM BBD BDT BIF BMD BND BOB BRL BSD BWP BZD CAD CDF CHF CLP CNY COP CRC CVE CZK DJF DKK DOP DZD EGP ETB EUR FJD FKP GBP GEL GIP GMD GNF GTQ GYD HKD HNL HTG HUF IDR ILS INR ISK JMD JPY KES KGS KHR KMF KRW KYD KZT LAK LBP LKR LRD LSL MAD MDL MGA MKD MNT MOP MUR MVR MWK MXN MYR MZN NAD NGN NIO NOK NPR NZD PAB PEN PGK PHP PKR PLN PYG QAR RON RSD RWF SAR SBD SCR SEK SGD SHP SLE SOS SRD STN SZL THB TJS TOP TRY TTD TWD TZS UAH UGX USD UYU UZS VND VUV WST XAF XCD XOF XPF YER ZAR ZMW'.split(' '));
const knownCurrencies=new Set(Object.values(clubCountryCurrencies));
export function clubKnownCurrency(currency:string){return knownCurrencies.has(currency.toUpperCase());}
const uncertainPrecision=new Set(['BHD','IQD','JOD','KWD','LYD','OMR','TND']);
const zeroDecimal=new Set('BIF CLP DJF GNF JPY KMF KRW MGA PYG RWF VND VUV XAF XOF XPF'.split(' '));
export function clubNormalizeCountry(value?:string|null){const country=value?.trim().toUpperCase()??'';return Object.hasOwn(clubCountryCurrencies,country)?country:null;}
export function clubLocalCurrency(country?:string|null){const normalized=clubNormalizeCountry(country);return normalized?clubCountryCurrencies[normalized]:'USD';}
// Stripe charges express ISK and UGX as *100 despite their zero-decimal display.
// HUF/TWD are two-decimal for charges (not payouts).
export function clubStripeMinorFactor(currency:string){return zeroDecimal.has(currency.toUpperCase())?1:100;}
export function clubStripeMinor(amount:number,currency:string){
 if(!/^[A-Z]{3}$/.test(currency)||!clubKnownCurrency(currency)||uncertainPrecision.has(currency)||!Number.isSafeInteger(amount)||amount<=0)return null;
 const minor=amount*clubStripeMinorFactor(currency);
 // Keep amounts inside the Postgres integer bound and conservative payment-method limits.
 const cap=['IDR','INR','COP'].includes(currency)?999999999:99999999;
 return Number.isSafeInteger(minor)&&minor<=cap?minor:null;
}
export function clubPriceFromMinor(amount:number,currency:string){return amount/clubStripeMinorFactor(currency);}
export function clubMoneyForCurrency(currency:string,rates?:Readonly<Record<string,number>>|null):Money|null{
 if(Object.hasOwn(clubFixedPrices,currency))return {currency,amount:clubFixedPrices[currency]};
 const usd=rates?.USD,local=rates?.[currency];
 if(!usd||!local||!Number.isFinite(usd)||!Number.isFinite(local)||usd<=0||local<=0)return null;
 const converted=annualClubUsd*local/usd;
 if(!Number.isFinite(converted)||converted<1)return null;
 // Whole local currency units, ending near the reference without increasing it.
 const unit=converted>=1000?100:converted>=100?10:converted>=20?5:1;
 const rounded=Math.max(1,Math.floor((converted+1)/unit)*unit-1);
 return {currency,amount:rounded};
}
export function clubMarketQuote(countryInput?:string|null,rates?:Readonly<Record<string,number>>|null,supported?:ReadonlySet<string>|null):ClubMarketQuote{
 const country=clubNormalizeCountry(countryInput);
 const localCurrency=clubLocalCurrency(country);
 const taxBehavior=country==='FR'?'inclusive':'exclusive';
 // France fixed by business rule, independent of visitor locale or FX source.
 if(country==='FR')return {country,localCurrency:'EUR',currency:'EUR',amount:89,taxBehavior,rateSource:'fixed',currencyVerified:supported?.has('EUR')===true};
 const local=clubMoneyForCurrency(localCurrency,rates);
 const available=supported?supported.has(localCurrency):clubCurrencyCandidates.has(localCurrency);
 if(local&&available&&clubStripeMinor(local.amount,local.currency)!==null){
  return {...local,country,localCurrency,taxBehavior,rateSource:Object.hasOwn(clubFixedPrices,localCurrency)?'fixed':'exchange',currencyVerified:supported?.has(localCurrency)===true};
 }
 return {country,localCurrency,currency:'USD',amount:annualClubUsd,taxBehavior,rateSource:'fallback',currencyVerified:supported?.has('USD')===true,...(local&&local.currency!=='USD'?{localEquivalent:local}:{})};
}
