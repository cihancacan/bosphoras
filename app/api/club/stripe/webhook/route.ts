import {NextResponse} from 'next/server';
import {createClient} from '@supabase/supabase-js';
import type Stripe from 'stripe';
import {clubConfig} from '@/lib/club/server';
import {clubStripe,clubOrderPattern} from '@/lib/club/stripe';
export const dynamic='force-dynamic';
export const runtime='nodejs';
function json(data:unknown,status=200){return NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});}
export async function POST(request:Request){
 const config=clubConfig();const pay=clubStripe();if(!config||!pay)return json({error:'disabled'},503);
 const signature=request.headers.get('stripe-signature');if(!signature)return json({error:'invalid'},400);
 let event:Stripe.Event;
 try{event=pay.stripe.webhooks.constructEvent(await request.text(),signature,pay.webhook);}catch{return json({error:'invalid'},400);}
 if(event.livemode)return json({error:'invalid'},400);
 try{
 const db=createClient(config.url,config.secret,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 let id:string|undefined,kind:string,amount:number|null,currency:string|null,session:string|null=null,intent:string|null=null,refunded=0;
 if(event.type==='checkout.session.completed'||event.type==='checkout.session.expired'){
  const s=event.data.object as Stripe.Checkout.Session;
  if(s.metadata?.club_environment!=='preview')return json({received:true});
  id=s.metadata.club_order_id;
  if(s.livemode||s.mode!=='payment')return json({error:'invalid'},400);
  if(event.type==='checkout.session.completed'&&s.payment_status!=='paid')return json({error:'pending'},503);
  kind=event.type==='checkout.session.completed'?'paid':'expired';amount=s.amount_total;currency=s.currency;session=s.id;
  intent=typeof s.payment_intent==='string'?s.payment_intent:s.payment_intent?.id??null;
 }else if(event.type==='charge.refunded'){
  const charge=event.data.object as Stripe.Charge;
  intent=typeof charge.payment_intent==='string'?charge.payment_intent:charge.payment_intent?.id??null;
  if(!intent||charge.livemode)return json({received:true});
  const pi=await pay.stripe.paymentIntents.retrieve(intent);
  if(pi.metadata?.club_environment!=='preview')return json({received:true});
  id=pi.metadata.club_order_id;kind='refund';amount=charge.amount;currency=charge.currency;refunded=charge.amount_refunded;
 }else return json({received:true});
 if(!id||!clubOrderPattern.test(id)||amount===null||!currency)return json({error:'invalid'},400);
 const {data,error}=await db.rpc('club_payment_event',{p_order:id,p_kind:kind,p_amount:amount,p_currency:currency,p_session:session,p_intent:intent,p_refunded:refunded});
 if(error||data!=='ok')return json({error:'reconciliation_required'},503);
 return json({received:true});
 }catch{return json({error:'unavailable'},503);}
}
