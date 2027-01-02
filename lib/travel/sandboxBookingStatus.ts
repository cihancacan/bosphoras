// The stable reference identifies one prepared payment, not an account or a guest.
export const sandboxBookingId=/^[0-9a-f]{32}$/;
export function sandboxClientReference(id:string){return 'BSP-SANDBOX-'+id;}
type BookingStatus={status:'confirmed'|'cancelled';reference:string}|{status:'pending'};
export function sandboxBookingResult(value:unknown):BookingStatus{
 if(!value||typeof value!=='object')return {status:'pending'};
 const row=value as Record<string,unknown>;
 if(typeof row.bookingId!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(row.bookingId))return {status:'pending'};
 const status=String(row.status).toUpperCase();
 if(status==='CONFIRMED')return {status:'confirmed',reference:row.bookingId};
 if(status==='CANCELLED'||status==='CANCELED')return {status:'cancelled',reference:row.bookingId};
 return {status:'pending'};
}
export function sandboxLookupResult(data:unknown,id:string):BookingStatus{
 if(!sandboxBookingId.test(id)||!Array.isArray(data))return {status:'pending'};
 const matches=data.filter(row=>row&&typeof row==='object'&&row.clientReference===sandboxClientReference(id));
 // Never guess when lookup results are absent or ambiguous.
 return matches.length===1?sandboxBookingResult(matches[0]):{status:'pending'};
}

export function validatedPrebookPrice(data:Record<string,unknown>|null,expected:number,currency:string,voucher:boolean){
 if(!data||data.currency!==currency||data.priceChanged||!Number.isFinite(expected)||expected<=0)return null;
 const price=voucher?data.sellingPriceToUser:data.price;
 if(typeof price!=='number'||!Number.isFinite(price)||price<=0)return null;
 if(voucher)return price<expected?price:null;
 if(data.sellingPriceToUser!=null&&data.sellingPriceToUser!==price)return null;
 return price===expected?price:null;
}

export function receiptStatus(value:unknown){
 const row=value as Record<string,unknown>|null;
 return sandboxBookingResult({bookingId:row?.reference,status:row?.status});
}
