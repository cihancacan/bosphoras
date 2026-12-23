import {NextResponse} from 'next/server';
import {clubContext} from '@/lib/club/server';
import {activeClubMembership} from '@/lib/club/entitlement';
import {clubNuiteeTestConfig,buildNuiteeSso,validatedNuiteeLoginUrl} from '@/lib/club/nuitee';
export const dynamic='force-dynamic';
export const runtime='nodejs';
function json(data:unknown,status=200){return NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});}
export async function GET(request:Request){
 try{
 const ctx=await clubContext(request);
 if('error' in ctx)return json({error:ctx.error},ctx.error==='unauthorized'?401:503);
 const membership=await activeClubMembership(ctx.db,ctx.user.id);
 return json({active:!!membership,endsAt:membership?.ends_at??null,hotelBenefitAvailable:false,reason:'supplier_discount_not_verified'});
 }catch{return json({error:'unavailable'},503);}
}
export async function POST(request:Request){
 try{
 const config=clubNuiteeTestConfig();if(!config)return json({error:'disabled'},503);
 const ctx=await clubContext(request);
 if('error' in ctx)return json({error:ctx.error},ctx.error==='unauthorized'?401:503);
 if(!config.ids.includes(ctx.user.id)||!ctx.user.email)return json({error:'forbidden'},403);
 const membership=await activeClubMembership(ctx.db,ctx.user.id);
 if(!membership)return json({error:'not_entitled'},403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'invalid'},400);
 const raw=await request.text();if(raw.length>512)return json({error:'invalid'},400);
 const body=JSON.parse(raw);
 if(body?.consent!==true||typeof body.firstName!=='string'||typeof body.lastName!=='string'||!body.firstName.trim()||body.firstName.length>80||body.lastName.length>80)return json({error:'invalid'},400);
 const payload=buildNuiteeSso({email:ctx.user.email,externalUserId:ctx.user.id,firstName:body.firstName.trim(),lastName:body.lastName.trim(),origin:config.origin},config.key);
 const response=await fetch(config.origin+'/v1/guest/auth/external-auth',{method:'POST',headers:{'Content-Type':'application/json','X-Liteapi-Key':config.key},body:JSON.stringify(payload),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)});
 if(!response.ok)return json({error:'supplier_unavailable'},503);
 const data=await response.json();const url=validatedNuiteeLoginUrl(data?.loginUrl,config.origin);
 if(!url)return json({error:'supplier_unavailable'},503);
 // SSO links are authentication credentials. No log, no cache, no database storage.
 // This is only an isolated identity test, NOT a booking discount.
 return json({loginUrl:url,hotelBenefitAvailable:false});
 }catch{return json({error:'unavailable'},503);}
}
