/** Match every selected criterion against the same offer, never a combination
 * of cheaper accommodation and a different meal plan or payment condition. */
export type RateFilterOption={price:number|null;board:string;payments:string[];refundable:boolean;verified:boolean;reference:boolean};
export type RateCriteria={board:string;payment:string;refund:boolean;priced:boolean;budget:string;nightly:string;nights:number};
export function matchingHotelRate<T extends RateFilterOption>(rates:readonly T[],c:RateCriteria):T|undefined{
 return rates.filter(o=>(!c.board||o.board===c.board)&&(!c.payment||o.payments.includes(c.payment))&&(!c.refund||o.refundable)&&(!c.priced||o.verified)&&(!c.budget||o.price!==null&&o.price<=Number(c.budget))&&(!c.nightly||o.price!==null&&o.price/c.nights<=Number(c.nightly))).sort((a,b)=>(a.price??Infinity)-(b.price??Infinity))[0];
}

