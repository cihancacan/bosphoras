import {NextRequest,NextResponse} from 'next/server';
import {createHash,createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
import {hotelEnginePreviewEnabled} from '@/lib/travel/hotelEnginePreviewGuard';

export const runtime='nodejs';
export const maxDuration=60;
const cookieName='__Host-bosphoras-test-stay';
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
  const raw=await req.text();if(raw.length>18000)return reply({},413);
  const b=JSON.parse(raw);
  if(b.action==='finish'){
   const s=read(req.cookies.get(cookieName)?.value||'',secret);
   if(!s.id||s.id!==b.id||s.exp<Date.now())return reply({},409);
   const result=await call('book',{prebookId:s.prebookId,holder:s.holder,guests:s.guests,payment:{method:'TRANSACTION_ID',transactionId:s.transactionId}});
   if(!result?.bookingId||String(result.status).toUpperCase()!=='CONFIRMED')return reply({},409);
   const response=reply({reference:result.bookingId});
   response.cookies.set(cookieName,'',{...options,maxAge:0});return response;
  }
  const offerId=clean(b.offerId,12000),voucherCode=clean(b.code,80);
  if(!offerId||/\s/.test(offerId)||voucherCode!==b.code||!['quote','prepare'].includes(b.action))return reply({},400);
  const email=clean(b.email,150),phone=clean(b.phone,30);
  const guests=Array.isArray(b.guests)?b.guests.map((g:any,i:number)=>({firstName:clean(g.firstName),lastName:clean(g.lastName),occupancyNumber:i+1,email})):[];
  if(b.action==='prepare'&&(!/^\S+@\S+\.\S+$/.test(email)||!phone||!guests.length||guests.length>6||guests.some((g:any)=>!g.firstName||!g.lastName)))return reply({},400);
  const data=await call('prebook',{offerId,usePaymentSdk:true,...(voucherCode?{voucherCode}:{})});
  const amount=voucherCode?data?.sellingPriceToUser:data?.price;
  if(!data||data.currency!==b.currency||!Number.isFinite(amount)||amount<=0||data.priceChanged||(!voucherCode&&Math.abs(amount-b.base)>0.001)||(voucherCode&&!(amount<b.base)))return reply({},409);
  if(b.action==='quote')return reply({amount});
  if(amount!==b.accepted||!data.prebookId||!data.transactionId||!data.secretKey)return reply({},409);
  const id=randomBytes(16).toString('hex');
  const token=seal({id,exp:Date.now()+900000,prebookId:data.prebookId,transactionId:data.transactionId,guests,holder:{firstName:guests[0].firstName,lastName:guests[0].lastName,email,phone}},secret);
  if(token.length>3700)return reply({},400);
  const response=reply({amount,id,secretKey:data.secretKey});
  response.cookies.set(cookieName,token,options);return response;
 }catch{return reply({},422);}
}
