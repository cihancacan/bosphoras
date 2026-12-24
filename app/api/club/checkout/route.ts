import {NextResponse} from 'next/server';
import {clubContext} from '@/lib/club/server';
import {clubStripe,clubAmountMinor} from '@/lib/club/stripe';
import {clubFixedPrices} from '@/lib/club/marketPricing';
import {clubPrice} from '@/app/club/pricing';
export const dynamic='force-dynamic';
export const runtime='nodejs';
function json(data:unknown,status=200){return NextResponse.json(data,{status,headers:{'Cache-Control':'private,no-store'}});}
export async function POST(request:Request){
 try{
 const pay=clubStripe();if(!pay)return json({error:'disabled'},503);
 const ctx=await clubContext(request);if('error' in ctx)return json({error:ctx.error},ctx.error==='unauthorized'?401:503);
 if(ctx.mode!==pay.mode||!ctx.salesOpen)return json({error:'disabled'},503);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'invalid'},400);
 const raw=await request.text();if(raw.length>512)return json({error:'invalid'},400);
 const quote=JSON.parse(raw);const price=await clubPrice();
 const locale=typeof quote?.locale==='string'&&['fr','en','tr','ar','ru','de','es','it','pt','zh'].includes(quote.locale)?quote.locale:'fr';
 if(quote?.amount!==price.amount||quote?.currency!==price.currency)return json({error:'price_changed'},409);
 if(!pay.livemode&&!price.currencyVerified&&!Object.hasOwn(clubFixedPrices,price.currency))return json({error:'currency_unavailable'},409);
 const amount=clubAmountMinor(price.amount,price.currency);if(amount===null)return json({error:'currency_unavailable'},409);
 const {db,user}=ctx;const currency=price.currency.toLowerCase();
 // Owner-confirmed: EUR 89 is the final tax-inclusive price for a single 12-month pass.
 // Other currencies and the applicable tax classification require separate confirmation.
 const taxCode=process.env.CLUB_PROD_STRIPE_TAX_CODE?.trim();
 const livePrice=process.env.CLUB_PROD_STRIPE_PRICE_EUR?.trim();
 if(pay.livemode){
  if(price.country!=='FR'||currency!=='eur'||!taxCode||!/^txcd_[0-9]{8}$/.test(taxCode)||!livePrice||!/^price_[A-Za-z0-9]+$/.test(livePrice))return json({error:'tax_configuration_pending'},503);
  const approved=await pay.stripe.prices.retrieve(livePrice,{expand:['product']});
  const product=approved.product;
  if(!approved.livemode||!approved.active||approved.type!=='one_time'||approved.unit_amount!==amount||approved.currency!==currency||approved.tax_behavior!=='inclusive'||typeof product==='string'||'deleted' in product||!product.active||product.metadata.programme!=='bosphoras_club'||product.tax_code!==taxCode)return json({error:'catalog_configuration_pending'},503);
 }
 const {data:order,error}=await db.rpc('club_begin_checkout',{p_user:user.id,p_amount:amount,p_currency:currency,p_locale:locale,p_origin:pay.origin});
 if(error||!order)return json({error:'unavailable'},503);
 if(order.error)return json({error:order.error},409);
 let session;
 if(order.stripe_session_id){
  session=await pay.stripe.checkout.sessions.retrieve(order.stripe_session_id);
 }else{
  const created=Math.floor(Date.parse(order.created_at)/1000);
  // Retry only within the same fixed 60 minute expiry window and Stripe idempotency retention.
  if(!Number.isFinite(created)||Date.now()/1000-created>=25*60)return json({error:'pending_review'},409);
  session=await pay.stripe.checkout.sessions.create({
   mode:'payment',client_reference_id:order.id,
   // No tax calculation or purchase is triggered by deploying this code; the production gate remains closed.
   ...(pay.livemode?{automatic_tax:{enabled:true},billing_address_collection:'required' as const}:{}),
   line_items:pay.livemode?[{quantity:1,price:livePrice!}]:[{quantity:1,price_data:{currency,unit_amount:amount,product_data:{name:'Bosphoras Club — 12 mois'}}}],
   metadata:{club_order_id:order.id,club_environment:pay.mode},
   payment_intent_data:{metadata:{club_order_id:order.id,club_environment:pay.mode}},
   success_url:order.return_origin+'/club/dashboard?payment=return&lang='+order.locale,cancel_url:order.return_origin+'/club/dashboard?payment=cancel&lang='+order.locale,
   expires_at:created+3600,allow_promotion_codes:false
  },{idempotencyKey:'club-'+pay.mode+'-'+order.id});
 }
 if(session.livemode!==pay.livemode||session.mode!=='payment'||session.metadata?.club_environment!==pay.mode||session.metadata?.club_order_id!==order.id||session.amount_total!==amount||session.currency!==currency)return json({error:'unavailable'},503);
 const {data:state,error:attachError}=await db.rpc('club_payment_event',{p_order:order.id,p_kind:'attach',p_amount:amount,p_currency:currency,p_session:session.id,p_intent:null,p_refunded:0});
 if(attachError||state!=='pending')return json({error:'pending_review'},409);
 if(session.status==='expired'){
  const expired=await db.rpc('club_payment_event',{p_order:order.id,p_kind:'expired',p_amount:amount,p_currency:currency,p_session:session.id,p_intent:null,p_refunded:0});
  return json({error:expired.error?'unavailable':'checkout_expired'},409);
 }
 if(session.status!=='open'||!session.url||new URL(session.url).origin!=='https://checkout.stripe.com')return json({error:'pending_review'},409);
 return json({url:session.url});
 }catch{return json({error:'unavailable'},503);}
}
