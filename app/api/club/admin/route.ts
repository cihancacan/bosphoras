import {NextResponse} from 'next/server';
import {randomBytes} from 'node:crypto';
import {clubContext,clubCodeHash} from '@/lib/club/server';
import {nuiteeCatalogueKey,probeNuiteeCatalogue} from '@/lib/club/nuiteeSandbox';
export const dynamic='force-dynamic';
export const runtime='nodejs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function json(data:unknown,status=200){return NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}});}
async function admin(request:Request){
 const ctx=await clubContext(request);
 if('error' in ctx)return null;
 return ctx.isAdmin?ctx:null;
}
export async function GET(request:Request){
 try{
 const ctx=await admin(request);if(!ctx)return json({error:'forbidden'},403);
 const {db}=ctx;
 const [d,b,c,m,p,a,financial,recentPayments]=await Promise.all([
 db.from('club_distributors').select('id,name,slug,enabled').order('name'),
 db.rpc('club_batch_summary'),
 db.from('club_activation_codes').select('id,batch_id,distributor_id,status,expires_at,redeemed_at').order('created_at',{ascending:false}).limit(100),
 db.from('club_memberships').select('id,user_id,status,starts_at,ends_at').order('created_at',{ascending:false}).limit(100),
 db.from('club_profiles').select('user_id,member_number,created_at').order('created_at',{ascending:false}).limit(100),
 db.from('club_audit_logs').select('id,event,subject_id,created_at').order('id',{ascending:false}).limit(30),
 db.rpc('club_payment_summary'),
 db.from('club_payments').select(ctx.mode==='production'?'id,currency,amount_minor,refunded_minor,state,created_at,quote_amount_minor,quote_country,billing_country,tax_behavior,tax_minor,paid_total_minor':'id,currency,amount_minor,refunded_minor,state,created_at').order('created_at',{ascending:false}).limit(100)
 ]);
 if([d,b,c,m,p,a,financial,recentPayments].some(x=>x.error))return json({error:'unavailable'},503);
 const [profiles,active,ready,redeemed]=await Promise.all([
 db.from('club_profiles').select('user_id',{count:'exact',head:true}),
 db.from('club_memberships').select('id',{count:'exact',head:true}).eq('status','active').gt('ends_at',new Date().toISOString()),
 db.from('club_activation_codes').select('id',{count:'exact',head:true}).eq('status','ready').or('expires_at.is.null,expires_at.gt.'+new Date().toISOString()),
 db.from('club_activation_codes').select('id',{count:'exact',head:true}).eq('status','redeemed')
 ]);
 if([profiles,active,ready,redeemed].some(x=>x.error))return json({error:'unavailable'},503);
 return json({nuiteeSandboxConfigured:!!nuiteeCatalogueKey(),distributors:d.data,batches:b.data,codes:c.data,memberships:m.data,profiles:p.data,audit:a.data,financial:financial.data,recentPayments:recentPayments.data,counts:{profiles:profiles.count,active:active.count,ready:ready.count,redeemed:redeemed.count}});
 }catch{return json({error:'unavailable'},503);}
}
export async function POST(request:Request){
 try{
 const ctx=await admin(request);if(!ctx)return json({error:'forbidden'},403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'invalid'},400);
 const raw=await request.text();if(raw.length>2048)return json({error:'invalid'},400);
 const body=JSON.parse(raw);if(!body||typeof body!=='object')return json({error:'invalid'},400);
 const {db,user,hmac}=ctx;
 if(body.action==='nuitee_probe'){
  return json(await probeNuiteeCatalogue(nuiteeCatalogueKey()));
 }
 if(body.action==='issue'){
 const {distributor,label,count,mode,currency,unitPrice}=body;
 if(typeof distributor!=='string'||!uuid.test(distributor)||typeof label!=='string'||!label.trim()||label.length>100||!Number.isInteger(count)||count<1||count>10000||!['manual','wholesale'].includes(mode)||!(currency===null||typeof currency==='string'&&/^[A-Z]{3}$/.test(currency))||!(unitPrice===null||typeof unitPrice==='number'&&Number.isFinite(unitPrice)&&unitPrice>=0&&unitPrice<=100000000)||((currency===null)!==(unitPrice===null))||(mode==='wholesale'&&unitPrice===null))return json({error:'invalid'},400);
 const codes=Array.from({length:count},()=>randomBytes(16).toString('hex').toUpperCase());
 const {data,error}=await db.rpc('club_issue_batch',{p_actor:user.id,p_distributor:distributor,p_label:label.trim(),p_hashes:codes.map(code=>clubCodeHash(code,hmac)),p_expires:null,p_mode:mode,p_currency:currency,p_price:unitPrice});
 if(error||!data)return json({error:'unavailable'},503);
 return json({batchId:data,codes});
 }
 if(body.action==='add_distributor'){
 const {slug,name}=body;
 if(typeof slug!=='string'||!/^[a-z0-9-]{1,60}$/.test(slug)||typeof name!=='string'||!name.trim()||name.length>100)return json({error:'invalid'},400);
 const {data,error}=await db.rpc('club_add_distributor',{p_actor:user.id,p_slug:slug,p_name:name.trim()});
 return error||!data?json({error:'conflict'},409):json({ok:true});
 }
 if(ctx.mode==='production'&&!ctx.salesOpen&&['batch_release','code_ready'].includes(body.action))return json({error:'sales_closed'},409);
 if(!['batch_release','batch_revoke','code_ready','code_revoke','membership_suspend','distributor_enable','distributor_disable'].includes(body.action)||typeof body.id!=='string'||!uuid.test(body.id))return json({error:'invalid'},400);
 const {data,error}=await db.rpc('club_admin_action',{p_actor:user.id,p_action:body.action,p_id:body.id});
 if(error)return json({error:'unavailable'},503);
 return data===true?json({ok:true}):json({error:'conflict'},409);
 }catch{return json({error:'unavailable'},503);}
}
