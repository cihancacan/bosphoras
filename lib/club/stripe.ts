import 'server-only';
import Stripe from 'stripe';
import {clubConfig} from './server';
const supported=new Set(['USD','EUR','GBP','TRY','AED','SAR','QAR','CAD','CHF']);
export function clubStripe(){
 const key=process.env.CLUB_TEST_STRIPE_SECRET_KEY?.trim();
 const webhook=process.env.CLUB_TEST_STRIPE_WEBHOOK_SECRET?.trim();
 const host=process.env.VERCEL_URL?.trim();
 if(!clubConfig()||process.env.CLUB_TEST_STRIPE_ENABLED!=='true'||!key?.startsWith('sk_test_')||!webhook?.startsWith('whsec_')||!host||!/^[-a-z0-9]+\.vercel\.app$/i.test(host))return null;
 return {stripe:new Stripe(key,{maxNetworkRetries:2}),webhook,origin:'https://'+host};
}
export function clubCheckoutEnabled(currency:string){return supported.has(currency)&&!!clubStripe();}
export function clubAmountMinor(amount:number,currency:string){
 if(!supported.has(currency)||!Number.isSafeInteger(amount)||amount<=0||amount>999999)return null;
 return amount*100;
}
export const clubOrderPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
