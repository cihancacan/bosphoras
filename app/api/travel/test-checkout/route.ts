import {clubContext,clubPublicConfig} from '@/lib/club/server';
import {activeClubMembership} from '@/lib/club/entitlement';
import {memberOffer} from '@/lib/travel/clubHotelQuote';
import {NextRequest,NextResponse} from 'next/server';
import {createHash,createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
import {hotelEnginePreviewEnabled} from '@/lib/travel/hotelEnginePreviewGuard';

export const runtime='nodejs';
export const maxDuration=60;
const cookieName='__Host-bosphoras-test-';
// Coalesce repeated sandbox callbacks on this instance. Production requires a durable transaction ledger.
const attempts=new Map<string,{expires:number;result:Promise<any>}>();

const options={secure:true,httpOnly:true,sameSite:'lax' as const,path:'/',maxAge:900};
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
 async function call(action:'prebook'|'book',body:object){
  const result=await fetch('https://book.liteapi.travel/v3.0/rates/'+action,{method:'POST',headers:{'X-API-Key':key!,'Content-Type':'application/json',accept:'application/json'},body:JSON.stringify(body),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(45000)});
  if(!result.ok)return null;
  return (await result.json()).data;
 }
 try{
  const raw=await req.text();if(raw.length>25000)return reply({},413);
  const b=JSON.parse(raw);
  if(b.action==='finish'){
   if(!/^[0-9a-f]{32}$/.test(b.id))return reply({},400);
   const s=read(req.cookies.get(cookieName+b.id)?.value||'',secret);
   if(!s.id||s.id!==b.id||s.exp<Date.now())return reply({},409);
   for(const [k,entry] of Array.from(attempts))if(entry.expires<Date.now())attempts.delete(k);
   const pending=attempts.get(s.id)?.result??call('book',{prebookId:s.prebookId,holder:s.holder,guests:s.guests,payment:{method:'TRANSACTION_ID',transactionId:s.transactionId}});
   attempts.set(s.id,{result:pending,expires:s.exp});
   const result=await pending;
   if(!result?.bookingId||String(result.status).toUpperCase()!=='CONFIRMED')return reply({},409);
   const response=reply({reference:result.bookingId});
   response.cookies.set(cookieName+s.id,'',{...options,maxAge:0});return response;
  }
  const offerId=clean(b.offerId,12000),voucherCode=clean(b.code,80);
  if(!offerId||/\s/.test(offerId)||voucherCode!==b.code||!['quote','prepare'].includes(b.action))return reply({},400);
  const email=clean(b.email,150),phone=clean(b.phone,30);
  const guests=Array.isArray(b.guests)?b.guests.map((g:any,i:number)=>({firstName:clean(g.firstName),lastName:clean(g.lastName),occupancyNumber:i+1,email})):[];
  const holder=b.holder?{firstName:clean(b.holder.firstName),lastName:clean(b.holder.lastName)}:guests[0];
  if(!Number.isFinite(b.base)||b.base<=0||!/^[A-Z]{3}$/.test(b.currency))return reply({},400);
  if(b.action==='prepare'&&(!holder?.firstName||!holder?.lastName||!/^\+[0-9]{6,15}$/.test(phone.replace(/ /g,''))||!/^\S+@\S+\.\S+$/.test(email)||!phone||!guests.length||guests.length>6||guests.some((g:any)=>!g.firstName||!g.lastName)))return reply({},400);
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
  const amount=voucherCode?data?.sellingPriceToUser:data?.price;
  if(!data||(b.club===true&&data.sellingPriceToUser!=null&&data.sellingPriceToUser!==expected)||data.currency!==b.currency||!Number.isFinite(amount)||amount<=0||data.priceChanged||(!voucherCode&&Math.abs(amount-expected)>0.001)||(voucherCode&&!(amount<b.base)))return reply({},409);
  if(b.action==='quote')return reply({amount,penalties});
  if(amount!==b.accepted||!data.prebookId||!data.transactionId||!data.secretKey)return reply({},409);
  const id=randomBytes(16).toString('hex');
  const token=seal({id,exp:Date.now()+900000,prebookId:data.prebookId,transactionId:data.transactionId,guests,holder:{firstName:holder.firstName,lastName:holder.lastName,email,phone}},secret);
  if(token.length>3700)return reply({},400);
  const response=reply({amount,id,secretKey:data.secretKey});
  response.cookies.set(cookieName+id,token,options);return response;
 }catch{return reply({},422);}
}
