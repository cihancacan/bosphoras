import 'server-only';
import Stripe from 'stripe';
import {clubConfig,clubRuntime} from './server';
import {clubStripeMinor,clubFixedPrices,type ClubMarketQuote} from './marketPricing';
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
export async function clubCheckoutEnabled(price:ClubMarketQuote){
 const c=clubConfig();if(!c||clubStripeMinor(price.amount,price.currency)===null||!clubStripe())return false;
 // Live checkout still remains France-only until international tax reconciliation and supplier benefit are implemented.
 if(c.mode==='production'&&(!price.country||!price.currencyVerified||(price.country!=='FR'&&process.env.CLUB_PROD_GLOBAL_CHECKOUT_ENABLED!=='true')))return false;
 if(c.mode==='preview'&&!price.currencyVerified&&!Object.hasOwn(clubFixedPrices,price.currency))return false;
 return (await clubRuntime(c))?.salesOpen===true;
}
export const clubAmountMinor=clubStripeMinor;
export const clubOrderPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
