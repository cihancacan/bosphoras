import 'server-only';
import Stripe from 'stripe';
import {clubConfig,clubRuntime} from './server';
const supported=new Set(['USD','EUR','GBP','TRY','AED','SAR','QAR','CAD','CHF']);
export function clubStripe(){
 const config=clubConfig();if(!config)return null;
 const live=config.mode==='production';
 const prefix=live?'CLUB_PROD_':'CLUB_TEST_';
 const key=process.env[prefix+'STRIPE_SECRET_KEY']?.trim();
 const webhook=process.env[prefix+'STRIPE_WEBHOOK_SECRET']?.trim();
 const host=process.env.VERCEL_URL?.trim();
 if(process.env[prefix+'STRIPE_ENABLED']!=='true'||!key||!webhook?.startsWith('whsec_'))return null;
 if(live?!key.startsWith('rk_live_'):!(key.startsWith('sk_test_')||key.startsWith('rk_test_')))return null;
 if(!live&&(!host||!/^[-a-z0-9]+\.vercel\.app$/i.test(host)))return null;
 return {stripe:new Stripe(key,{maxNetworkRetries:2}),webhook,origin:live?'https://www.bosphoras.com':'https://'+host,livemode:live,mode:config.mode};
}
export async function clubCheckoutEnabled(currency:string){
 const c=clubConfig();if(!c||!supported.has(currency)||!clubStripe())return false;
 return (await clubRuntime(c))?.salesOpen===true;
}
export function clubAmountMinor(amount:number,currency:string){
 if(!supported.has(currency)||!Number.isSafeInteger(amount)||amount<=0||amount>999999)return null;
 return amount*100;
}
export const clubOrderPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
