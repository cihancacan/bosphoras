import {createHmac} from 'node:crypto';
import {sandboxBookingId,sandboxBookingResult} from './sandboxBookingStatus';

type Rpc = (name:string,args:Record<string,unknown>)=>PromiseLike<{data:unknown;error:unknown}>;
export function sandboxPaymentFingerprint(transactionId:string,key:Buffer){
 if(typeof transactionId!=='string'||!transactionId.length||transactionId.length>512||transactionId.trim()!==transactionId)throw new Error('invalid_payment');
 return createHmac('sha256',key).update('hotel-sandbox-payment:v1:'+transactionId).digest('hex');
}
export function sandboxBookingLedger(rpc:Rpc,key:Buffer){
 async function check(name:string,args:Record<string,unknown>){
  const {data,error}=await rpc(name,args);
  if(error||typeof data!=='boolean')throw new Error('sandbox_ledger_unavailable');
  return data;
 }
 return {
  prepare(id:string,transactionId:string,expires:number){
   if(!sandboxBookingId.test(id))throw new Error('invalid_attempt');
   return check('hotel_booking_prepare',{p_id:id,p_fingerprint:sandboxPaymentFingerprint(transactionId,key),p_expires:new Date(expires).toISOString()});
  },
  claim(id:string,transactionId:string){
   if(!sandboxBookingId.test(id))throw new Error('invalid_attempt');
   return check('hotel_booking_claim',{p_id:id,p_fingerprint:sandboxPaymentFingerprint(transactionId,key)});
  },
  observe(id:string,result:ReturnType<typeof sandboxBookingResult>){
   if(!sandboxBookingId.test(id)||result.status==='pending')return Promise.resolve(false);
   return check('hotel_booking_observe',{p_id:id,p_state:result.status,p_reference:result.reference});
  }
 };
}
// Only the atomic persistent claim may authorize a Book call. Retrying a failed
// claim is safe: if the previous database operation committed, the next claim
// returns false and only a supplier lookup is allowed. Never retry Book itself.
export async function bookSandboxOnce(claim:()=>Promise<boolean>,book:()=>Promise<unknown>,lookup:()=>Promise<ReturnType<typeof sandboxBookingResult>>){
 let claimed=false;
 try{claimed=await claim();}catch{
  const result=await lookup();
  return {result,retryClaim:result.status==='pending'};
 }
 if(claimed!==true)return {result:await lookup(),retryClaim:false};
 let result:ReturnType<typeof sandboxBookingResult>={status:'pending'};
 try{result=sandboxBookingResult(await book());}catch{}
 return {result:result.status==='pending'?await lookup():result,retryClaim:false};
}
