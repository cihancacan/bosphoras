/** Every option must satisfy all conditions for the same offer, not a combination
 * of a cheaper room and a different meal or payment plan. Unknown totals sort last. */
export type RoomOfferOption={key:string;boards:string[];payments:string[];refundable:boolean;price:number|null;complete:boolean};
export type RoomOfferCriteria={board:string;payment:string;refund:boolean;complete:boolean;sort:'asc'|'desc'};
export function commonRoomBoard(boards:readonly string[]):string{
 return boards.length&&boards.every(b=>b&&b===boards[0])?boards[0]:'';
}
function comparePrice(a:number|null,b:number|null,sort:RoomOfferCriteria['sort']){
 const x=a!==null&&Number.isFinite(a)?a:null,y=b!==null&&Number.isFinite(b)?b:null;
 if(x===null)return y===null?0:1;if(y===null)return -1;
 return sort==='desc'?y-x:x-y;
}
export function filterRoomOfferGroups<T extends RoomOfferOption,G extends {key:string;choices:T[]}>(groups:readonly G[],criteria:RoomOfferCriteria){
 const matches=(c:T)=>(!criteria.board||commonRoomBoard(c.boards)===criteria.board)&&(!criteria.payment||c.payments.includes(criteria.payment))&&(!criteria.refund||c.refundable)&&(!criteria.complete||c.complete);
 return groups.map(group=>({...group,choices:group.choices.filter(matches).sort((a,b)=>comparePrice(a.price,b.price,criteria.sort))}))
  .filter(group=>group.choices.length>0)
  .sort((a,b)=>comparePrice(a.choices[0].price,b.choices[0].price,criteria.sort));
}

