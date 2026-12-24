import {NextResponse} from 'next/server';
import {clubContext} from '@/lib/club/server';
import {parseClubHotelRequest,compareClubNuiteeRates} from '@/lib/club/nuiteeRates';
export const dynamic='force-dynamic';
export const runtime='nodejs';
function json(data:unknown,status=200){return NextResponse.json(data,{status,headers:{'Cache-Control':'private,no-store','Referrer-Policy':'no-referrer'}});}
export async function POST(request:Request){
 try{
  const ctx=await clubContext(request);
  if('error' in ctx||!ctx.isAdmin)return json({error:'forbidden'},403);
  if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'invalid'},400);
  const raw=await request.text();if(raw.length>1024)return json({error:'invalid'},400);
  const input=parseClubHotelRequest(JSON.parse(raw));if(!input)return json({error:'invalid'},400);
  return json(await compareClubNuiteeRates(input));
 }catch{return json({error:'unavailable'},503);}
}
