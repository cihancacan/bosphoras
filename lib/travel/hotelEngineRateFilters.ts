/** Match every selected criterion against the same offer, never a combination
 * of cheaper accommodation and a different meal plan or payment condition. */
export type RateFilterOption={price:number|null;board:string;payments:string[];refundable:boolean;verified:boolean;reference:boolean;clubAmount?:number|null};
export type RateCriteria={board:string;payment:string;refund:boolean;priced:boolean;budget:string;nightly:string;nights:number;club?:boolean};
export function matchingHotelRate<T extends RateFilterOption>(rates:readonly T[],c:RateCriteria,preferDirect=false):T|undefined{
 return rates.filter(o=>(!c.board||c.board.split(',').includes(o.board))&&(!c.payment||c.payment.split(',').some(p=>o.payments.includes(p)))&&(!c.refund||o.refundable)&&(!c.priced||o.verified)&&(!c.club||o.verified&&typeof o.clubAmount==='number'&&o.clubAmount>0&&o.price!==null&&o.clubAmount<o.price)&&(!c.budget||o.price!==null&&o.price<=Number(c.budget))&&(!c.nightly||o.price!==null&&o.price/c.nights<=Number(c.nightly))).sort((a,b)=>preferDirect&&a.verified!==b.verified?Number(b.verified)-Number(a.verified):(a.price??Infinity)-(b.price??Infinity))[0];
}
