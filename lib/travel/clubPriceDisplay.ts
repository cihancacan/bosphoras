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

/** Indicative Club target from the unmodified API retail price; not a bookable quote. */
export function clubTargetAmount(amount:number,currency:string):number|null{
 if(!Number.isFinite(amount)||amount<=0||! /^[A-Z]{3}$/.test(currency))return null;
 const digits=new Intl.NumberFormat('en',{style:'currency',currency}).resolvedOptions().maximumFractionDigits??2;
 const scale=10**digits;const minor=Math.round(amount*scale);if(!Number.isSafeInteger(minor)||minor<=0)return null;
 const target=Math.round(minor*0.9);return target>0&&target<minor?target/scale:null;
}


/** Publicly displayable estimate only. Do not reveal prices below the verified public
 * floor, or imply a discount that exceeds the commission on the same offer.
 * Fixed property charges are retained, not discounted by the supplier. */
export function publicClubTarget({retail,fees,floor,commission,currency}:{retail:number;fees:number;floor:number;commission:number;currency:string}):number|null{
 if(![retail,fees,floor,commission].every(Number.isFinite)||retail<=0||fees<0||floor<=0||commission<=0||commission>retail)return null;
 const total=retail+fees, target=clubTargetAmount(total,currency);
 if(target===null)return null;
 const digits=new Intl.NumberFormat('en',{style:'currency',currency}).resolvedOptions().maximumFractionDigits??2;
 const scale=10**digits;
 // Compare integer minor units; round requirements up rather than leak a below-floor quote.
 const targetMinor=Math.round(target*scale), feeMinor=Math.ceil(fees*scale-1e-7);
 const minRetail=Math.ceil(floor*scale-1e-7),discountMinor=Math.round(total*scale)-targetMinor;
 if(targetMinor-feeMinor<minRetail||discountMinor>Math.floor(commission*scale+1e-7))return null;
 return target;
}

/** Internal UX calculation from the already displayed public amount only.
 * This does not authorize a rate or a booking and is unavailable outside this preview branch. */
export function internalClubPreviewTarget(env:Record<string,string|undefined>,requested:boolean,publicAmount:number|null,currency:string):number|null{
 return requested&&clubUiFixtureEnabled(env)&&publicAmount!==null?clubTargetAmount(publicAmount,currency):null;
}
