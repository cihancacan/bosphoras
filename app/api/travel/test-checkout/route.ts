import {clubContext,clubPublicConfig,clubConfig,clubDatabase} from '@/lib/club/server';
import {activeClubMembership} from '@/lib/club/entitlement';
import {memberOffer} from '@/lib/travel/clubHotelQuote';
import {NextRequest,NextResponse} from 'next/server';
import {createHash,createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
import {hotelEnginePreviewEnabled} from '@/lib/travel/hotelEnginePreviewGuard';
import {validatedPrebookPrice,sandboxBookingId,sandboxClientReference,sandboxLookupResult} from '@/lib/travel/sandboxBookingStatus';

import {sandboxBookingLedger,bookSandboxOnce} from '@/lib/travel/sandboxBookingLedger';

export const runtime='nodejs';
export const maxDuration=60;
const cookieName='__Host-bosphoras-test-';
const statusCookieName='__Host-bosphoras-test-status-';

const options={secure:true,httpOnly:true,sameSite:'lax' as const,path:'/',maxAge:900};
const statusOptions={...options,maxAge:86400};
const reply=(data:object,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
const clean=(s:unknown,n=70)=>typeof s==='string'&&s.trim().length<=n?s.trim():'';
function seal(data:object,key:Buffer){
 const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key,iv);
 return Buffer.concat([iv,c.update(JSON.stringify(data)),c.final(),c.getAuthTag()]).toString('base64url');
}
function read(token:string,key:Buffer){
 const b=Buffer.from(token,'base64url'),c=createDecipheriv('aes-256-gcm',key,b.subarray(0,12));
 c.setAuthTag(b.subarray(-16));
 return JSON.parse(Buffer.concat([c.update(b.subarray(12,-16)),c.final()]).toString());
}
export async function POST(req:NextRequest){
 const key=process.env.NUITEE_API_KEY?.trim();
 if(!hotelEnginePreviewEnabled()||!key?.startsWith('sand_'))return reply({error:'sandbox'},403);
 if(req.headers.get('origin')!=='https://'+req.headers.get('host')||!req.headers.get('content-type')?.startsWith('application/json'))return reply({},403);
 const secret=createHash('sha256').update('preview-session:'+key).digest();
 const config=clubConfig();
 const ledger=config?.mode==='preview'&&config.shared&&config.sandbox
  ?sandboxBookingLedger((name,args)=>clubDatabase(config).rpc(name,args),secret):null;
 async function call(action:'prebook'|'book',body:object){
  const result=await fetch('https://book.liteapi.travel/v3.0/rates/'+action,{method:'POST',headers:{'X-API-Key':key!,'Content-Type':'application/json',accept:'application/json'},body:JSON.stringify(body),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(action==='book'?35000:45000)});
  if(!result.ok)return null;
  return (await result.json()).data;
 }
 async function lookup(id:string){
  try{
   const url=new URL('https://book.liteapi.travel/v3.0/bookings');
   url.searchParams.set('clientReference',sandboxClientReference(id));
   const result=await fetch(url,{headers:{'X-API-Key':key!,accept:'application/json'},redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000)});
   if(!result.ok)return {status:'pending' as const};
   return sandboxLookupResult((await result.json()).data,id);
  }catch{return {status:'pending' as const};}
 }
 async function record(id:string,result:Awaited<ReturnType<typeof lookup>>){
  if(result.status==='pending')return result;
  if(!ledger)return result; // Supplier lookup remains authoritative for older receipts.
  try{await ledger.observe(id,result);}catch{/* Never retry Book because audit persistence failed. */}
  return result;
 }
 function readSession(name:string,id:string){
  try{const data=read(req.cookies.get(name+id)?.value||'',secret);const valid=data.id===id&&Number.isFinite(data.exp)&&data.exp>Date.now();
   if(!valid)return null;
   if(name===statusCookieName)return data.kind==='status'?data:null;
   return (data.kind==='transaction'||data.kind===undefined)&&typeof data.prebookId==='string'&&typeof data.transactionId==='string'&&Array.isArray(data.guests)&&data.holder?data:null;
  }catch{return null;}
 }
 function statusToken(id:string){
  return seal({id,kind:'status',exp:Date.now()+86400000},secret);
 }
 try{
  const raw=await req.text();if(raw.length>25000)return reply({},413);
  const b=JSON.parse(raw);
  if(b.action==='status'||b.action==='finish'){
   if(typeof b.id!=='string'||!sandboxBookingId.test(b.id))return reply({},400);
   const id:string=b.id;
   const receipt=readSession(statusCookieName,id);
   // Status access is authorized by an encrypted HttpOnly cookie, not the reference alone.
   if(b.action==='status')return receipt?reply(await record(id,await lookup(id))):reply({},409);
   const s=readSession(cookieName,id);
   if(!s)return receipt?reply(await record(id,await lookup(id))):reply({},409);
   const attempt=await bookSandboxOnce(
    ()=>ledger?ledger.claim(id,s.transactionId):Promise.reject(new Error('sandbox_ledger_unavailable')),
    ()=>call('book',{clientReference:sandboxClientReference(id),prebookId:s.prebookId,holder:s.holder,guests:s.guests,payment:{method:'TRANSACTION_ID',transactionId:s.transactionId}}),
    ()=>lookup(id)
   );
   // A database outage before Book is not a final acknowledgment. Keep the
   // original transaction cookie, so the same atomic claim can be requested again.
   if(attempt.retryClaim)return reply({error:'sandbox_ledger_unavailable'},503);
   const final=await record(id,attempt.result);
   const response=reply(final);
   // In case of uncertainty, the browser may perform read-only lookups but never auto-retry Book.
   response.cookies.set(cookieName+id,'',{...options,maxAge:0});
   response.cookies.set(statusCookieName+id,statusToken(id),statusOptions);
   return response;
  }
  const offerId=clean(b.offerId,12000),voucherCode=clean(b.code,80);
  if(!offerId||/\s/.test(offerId)||voucherCode!==b.code||!['quote','prepare'].includes(b.action))return reply({},400);
  const email=clean(b.email,150),phone=clean(b.phone,30);
  const guests=Array.isArray(b.guests)?b.guests.map((g:any,i:number)=>({firstName:clean(g.firstName),lastName:clean(g.lastName),occupancyNumber:i+1,email})):[];
  const holder=b.holder?{firstName:clean(b.holder.firstName),lastName:clean(b.holder.lastName)}:guests[0];
  if(!Number.isFinite(b.base)||b.base<=0||!/^[A-Z]{3}$/.test(b.currency))return reply({},400);
  if(b.action==='prepare'&&(!holder?.firstName||!holder?.lastName||!/^\+[0-9]{6,15}$/.test(phone.replace(/ /g,''))||!/^\S+@\S+\.\S+$/.test(email)||!phone||!guests.length||guests.length>6||guests.some((g:any)=>!g.firstName||!g.lastName)))return reply({},400);
  if(b.action==='prepare'&&!ledger)return reply({error:'sandbox_ledger_unavailable'},503);
  let chosen=offerId,expected=b.base,penalties:number[][]|undefined;
  if(b.club===true){
   if(voucherCode||!b.proof)return reply({error:'club'},400);
   if(b.demo===true){
    if(process.env.VERCEL_ENV!=='preview'||process.env.VERCEL_GIT_COMMIT_REF!=='preview-club-ux-20261225'||!key.startsWith('sand_')||req.headers.has('authorization')||await clubPublicConfig())return reply({},403);
   }else{
   const ctx=await clubContext(req);
   if('error' in ctx||ctx.mode!=='preview'||!await activeClubMembership(ctx.db,ctx.user.id))return reply({error:'membership'},403);
   }
   const match=await memberOffer(b.proof,offerId,b.base,b.currency);
   if(!match||Math.abs(match.fees-b.fees)>0.001||!Number.isFinite(b.fees))return reply({error:'rate'},409);
   chosen=match.id;expected=match.price;penalties=match.penalties;
  }
  const data=await call('prebook',{offerId:chosen,usePaymentSdk:true,...(voucherCode?{voucherCode}:{})});
  const amount=validatedPrebookPrice(data,expected,b.currency,!!voucherCode);
  if(amount===null)return reply({},409);
  if(b.action==='quote')return reply({amount,penalties});
  if(amount!==b.accepted||!data.prebookId||!data.transactionId||!data.secretKey)return reply({},409);
  const id=randomBytes(16).toString('hex');
  const exp=Date.now()+900000;
  const token=seal({id,kind:'transaction',exp,prebookId:data.prebookId,transactionId:data.transactionId,guests,holder:{firstName:holder.firstName,lastName:holder.lastName,email,phone}},secret);
  if(token.length>3700)return reply({},400);
  try{if(!ledger||!await ledger.prepare(id,data.transactionId,exp))return reply({error:'sandbox_ledger_conflict'},409);}
  catch{return reply({error:'sandbox_ledger_unavailable'},503);}
  const response=reply({amount,id,secretKey:data.secretKey});
  response.cookies.set(cookieName+id,token,options);
  response.cookies.set(statusCookieName+id,statusToken(id),statusOptions);return response;
 }catch{return reply({},422);}
}
