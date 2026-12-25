// Server callers must check supplier permissions and membership before serializing a quote.
// This helper returns only the amount eligible for display, never supplier identifiers.
export type ClubDisplayQuote = {
 amount:number; currency:string; sameConditions:boolean; bookable:boolean;
 supplierVerified:boolean; publicDisplayAllowed:boolean; memberDisplayAllowed:boolean;
 validUntil:number;
};
export function visibleClubAmount(publicAmount:number|null,currency:string,quote:ClubDisplayQuote|null,activeMember:boolean,now=Date.now()):number|null{
 if(!quote||publicAmount===null||!Number.isFinite(publicAmount)||publicAmount<=0||
 !Number.isFinite(quote.amount)||quote.amount<=0||quote.amount>=publicAmount||
 currency!==quote.currency||!quote.sameConditions||!quote.bookable||!quote.supplierVerified||
 !Number.isFinite(quote.validUntil)||quote.validUntil<=now||
 !(quote.publicDisplayAllowed||(activeMember&&quote.memberDisplayAllowed)))return null;
 return quote.amount;
}
export function clubUiFixtureEnabled(env:Record<string,string|undefined>){
 return env.VERCEL_ENV==='preview'&&env.VERCEL_GIT_COMMIT_REF==='preview-club-ux-20261225'&&env.HOTEL_ENGINE_PREVIEW_DISABLED!=='true';
}
