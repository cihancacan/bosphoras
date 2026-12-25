/** Use the actual supplier SSP as a public reference, not a changed rate or markup.
 * Do not reveal lower underlying rates in public/guest Preview HTML.
 * No fee arithmetic on a reference because the SSP can already include fees. */
export function displayHotelPrice(retail:number,floor:number):{amount:number;referenceOnly:boolean}|null{
 if(!Number.isFinite(retail)||retail<=0||!Number.isFinite(floor)||floor<0)return null;
 return floor>retail?{amount:floor,referenceOnly:true}:{amount:retail,referenceOnly:false};
}

