import { NextResponse } from 'next/server';
import { clubContext,clubCodeHash } from '@/lib/club/server';
export const dynamic='force-dynamic';
export const runtime='nodejs';
function json(data:unknown,status=200){return NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}});}
export async function GET(request:Request){
 try{
  const ctx=await clubContext(request);
  if('error' in ctx)return json({error:ctx.error},ctx.error==='unauthorized'?401:503);
  const {db,user}=ctx;
  const [p,m]=await Promise.all([
   db.from('club_profiles').select('member_number').eq('user_id',user.id).single(),
   db.from('club_memberships').select('status,starts_at,ends_at').eq('user_id',user.id).order('ends_at',{ascending:false}).limit(1).maybeSingle()
  ]);
  if(p.error||m.error)return json({error:'unavailable'},503);
  const membership=m.data;
  const now=Date.now();
  const status=membership?(membership.status==='active'&&Date.parse(membership.ends_at)<=now?'expired':membership.status):'free';
  return json({email:user.email,memberNumber:p.data.member_number,status,startsAt:membership?.starts_at??null,endsAt:membership?.ends_at??null});
 }catch{return json({error:'unavailable'},503);}
}
export async function POST(request:Request){
 try{
  const ctx=await clubContext(request);
  if('error' in ctx)return json({error:ctx.error},ctx.error==='unauthorized'?401:503);
  if(ctx.mode==='production'&&!ctx.salesOpen)return json({error:'disabled'},503);
  // Restrict to a small JSON request. Code redemption is atomic and rate-limited in SQL.
  if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'invalid'},400);
  const body=await request.text();
  if(body.length>512)return json({error:'invalid'},400);
  let raw:unknown;try{raw=JSON.parse(body).code;}catch{return json({error:'invalid'},400);}
  if(typeof raw!=='string')return json({error:'invalid'},400);
  const code=raw.trim().toUpperCase().replace(/-/g,'');
  if(!/^[A-F0-9]{32}$/.test(code))return json({error:'invalid'},400);
  const {data,error}=await ctx.db.rpc('club_redeem_code',{p_user:ctx.user.id,p_hash:clubCodeHash(code,ctx.hmac)});
  if(error)return json({error:'unavailable'},503);
  if(data==='activated')return json({status:'activated'});
  if(data==='rate_limited')return json({error:'rate_limited'},429);
  if(data==='already_active')return json({error:'already_active'},409);
  return json({error:'invalid'},400);
 }catch{return json({error:'unavailable'},503);}
}
