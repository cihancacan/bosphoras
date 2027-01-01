/** Every option must satisfy all conditions for the same offer, not a combination
 * of a cheaper room and a different meal or payment plan. Unknown totals sort last. */
export type RoomOfferOption={key:string;boards:string[];payments:string[];refundable:boolean;price:number|null;complete:boolean;direct?:boolean};
export type RoomOfferCriteria={board:string;payment:string;refund:boolean;complete:boolean;max?:number;sort:'asc'|'desc'};
export function commonRoomBoard(boards:readonly string[]):string{
 return boards.length&&boards.every(b=>b&&b===boards[0])?boards[0]:'';
}
function comparePrice(a:number|null,b:number|null,sort:RoomOfferCriteria['sort']){
 const x=a!==null&&Number.isFinite(a)?a:null,y=b!==null&&Number.isFinite(b)?b:null;
 if(x===null)return y===null?0:1;if(y===null)return -1;
 return sort==='desc'?y-x:x-y;
}
export function filterRoomOfferGroups<T extends RoomOfferOption,G extends {key:string;choices:T[]}>(groups:readonly G[],criteria:RoomOfferCriteria){
 const matches=(c:T)=>(!criteria.board||criteria.board.split(',').includes(commonRoomBoard(c.boards)))&&(!criteria.payment||criteria.payment.split(',').some(v=>c.payments.includes(v)))&&(!criteria.refund||c.refundable)&&(!criteria.complete||c.complete)&&(!criteria.max||c.price!==null&&c.price<=criteria.max);
 const order=(a:T,b:T)=>Number(a.direct===false)-Number(b.direct===false)||comparePrice(a.price,b.price,criteria.sort);
 return groups.map(group=>({...group,choices:group.choices.filter(matches).sort(order)}))
  .filter(group=>group.choices.length>0)
  .sort((a,b)=>order(a.choices[0],b.choices[0]));
}

export function readRoomCriteria(q:URLSearchParams):RoomOfferCriteria{
 const codes=(key:string)=>[...new Set((q.get(key)||'').split(',').filter(v=>/^[A-Z_]{2,24}$/.test(v)))].slice(0,10).join(',');
 const max=Number(q.get('roomMax'));
 return {board:codes('roomMeal'),payment:codes('roomPay'),refund:q.get('roomRefund')==='1',complete:q.get('roomTotal')==='1',sort:q.get('roomSort')==='desc'?'desc':'asc',max:Number.isFinite(max)&&max>0?max:undefined};
}
export function writeRoomCriteria(q:URLSearchParams,c:RoomOfferCriteria){
 const values={roomMeal:c.board,roomPay:c.payment,roomRefund:c.refund?'1':'',roomTotal:c.complete?'1':'',roomSort:c.sort==='desc'?'desc':'',roomMax:c.max?String(c.max):''};
 for(const [key,value] of Object.entries(values)){if(value)q.set(key,value);else q.delete(key);}
 return q;
}
