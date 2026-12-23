// Monetary values are integer minor units in the SAME currency, never client-supplied.
// This is a policy check, NOT an implementation of supplier discounts.
export type ClubRateEvidence = {
 product:'hotel'|'flight'|'other';
 activeMember:boolean;
 currency:string;
 publicPriceMinor:number;
 supplierCostMinor:number;
 otherCostMinor:number;
 minimumProfitMinor:number;
 supplierFloorMinor:number;
 sameConditions:boolean;
 supplierRulesVerified:boolean;
 memberChannelVerified:boolean;
 noUnapprovedStacking:boolean;
};
export function clubRateDecision(e:ClubRateEvidence){
 if(e.product!=='hotel'||!e.activeMember)return {allowed:false as const,reason:'not_entitled'};
 if(!/^[A-Z]{3}$/.test(e.currency)||![e.publicPriceMinor,e.supplierCostMinor,e.otherCostMinor,e.minimumProfitMinor,e.supplierFloorMinor].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1_000_000_000)||e.publicPriceMinor<=0||e.minimumProfitMinor<=0)return {allowed:false as const,reason:'invalid_amount'};
 if(!e.sameConditions||!e.supplierRulesVerified||!e.memberChannelVerified||!e.noUnapprovedStacking)return {allowed:false as const,reason:'supplier_unverified'};
 const discountMinor=Math.floor(e.publicPriceMinor/10);
 const memberPriceMinor=e.publicPriceMinor-discountMinor;
 const marginMinor=memberPriceMinor-e.supplierCostMinor-e.otherCostMinor;
 if(discountMinor<=0||memberPriceMinor<e.supplierFloorMinor||marginMinor<e.minimumProfitMinor)return {allowed:false as const,reason:'margin_or_floor'};
 return {allowed:true as const,discountMinor,memberPriceMinor,marginMinor,currency:e.currency};
}
