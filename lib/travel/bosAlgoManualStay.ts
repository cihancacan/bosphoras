import type {TravelLocale} from './i18n';
export type OfferOccupancy={adults:number;children:number[]};
export function validOfferOccupancies(input:unknown):input is OfferOccupancy[]{
 if(!Array.isArray(input)||input.length<1||input.length>6)return false;
 return input.every(r=>r&&Number.isInteger(r.adults)&&r.adults>=1&&r.adults<=12&&Array.isArray(r.children)&&r.children.length<=6&&r.children.every((age:unknown)=>typeof age==='number'&&Number.isInteger(age)&&age>=0&&age<=17))&&input.reduce((total,r)=>total+r.adults,0)<=12;
}
export function stayNights(checkin:string,checkout:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(checkin)||!/^\d{4}-\d{2}-\d{2}$/.test(checkout))return 0;
 const a=Date.parse(checkin),b=Date.parse(checkout);
 if(!Number.isFinite(a)||!Number.isFinite(b)||new Date(a).toISOString().slice(0,10)!==checkin||new Date(b).toISOString().slice(0,10)!==checkout)return 0;
 const nights=(b-a)/86400000;return Number.isInteger(nights)&&nights>=1&&nights<=365?nights:0;
}
export const occupancySummary:Record<TravelLocale,{room:string;rooms:string;night:string;nights:string}>={
 fr:{room:'chambre',rooms:'chambres',night:'nuit',nights:'nuits'},
 en:{room:'room',rooms:'rooms',night:'night',nights:'nights'},
 de:{room:'Zimmer',rooms:'Zimmer',night:'Nacht',nights:'Nächte'},
 tr:{room:'oda',rooms:'oda',night:'gece',nights:'gece'},
 es:{room:'habitación',rooms:'habitaciones',night:'noche',nights:'noches'},
 it:{room:'camera',rooms:'camere',night:'notte',nights:'notti'},
 pt:{room:'quarto',rooms:'quartos',night:'noite',nights:'noites'},
 ru:{room:'номер',rooms:'номеров',night:'ночь',nights:'ночей'},
 ar:{room:'غرفة',rooms:'غرف',night:'ليلة',nights:'ليالٍ'},
 zh:{room:'间客房',rooms:'间客房',night:'晚',nights:'晚'}
};
