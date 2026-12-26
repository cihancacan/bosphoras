import type {TravelLocale} from '@/lib/travel/i18n';
import type {ListingRate} from '@/lib/travel/hotelEngineListing';
import {boardLabel,paymentLabel} from './hotelOfferWords';
import {hotelTermsWords} from './hotelTermsWords';
import {hotelFilterCopy} from './hotelFilterCopy';

const copy:Record<TravelLocale,readonly [string,string]> = {
 fr:['Conditions du tarif affiché','Repas et annulation à confirmer'],
 en:['Conditions of this rate','Meals and cancellation to be confirmed'],
 tr:['Gösterilen fiyatın koşulları','Yemek ve iptal koşulları doğrulanmalı'],
 de:['Konditionen dieses Tarifs','Verpflegung und Stornierung zu bestätigen'],
 es:['Condiciones de esta tarifa','Comidas y cancelación por confirmar'],
 it:['Condizioni di questa tariffa','Pasti e cancellazione da confermare'],
 pt:['Condições desta tarifa','Refeições e cancelamento a confirmar'],
 ru:['Условия этого тарифа','Питание и отмена требуют подтверждения'],
 ar:['شروط السعر المعروض','الوجبات والإلغاء بحاجة إلى تأكيد'],
 zh:['当前价格的条件','餐饮和取消条件待确认']
};
export function hotelCardHeading(locale:TravelLocale){return copy[locale][0];}
export function hotelRatingRemark(rating:number|null|undefined,locale:TravelLocale){
 if(typeof rating!=='number'||!Number.isFinite(rating)||rating>10||rating<7)return '';
 return hotelFilterCopy(locale)[rating>=9?21:rating>=8?20:19];
}
export type HotelCardFact={kind:'board'|'cancellation'|'payment'|'unknown';text:string;tone:'positive'|'neutral'|'restricted';code?:string};
/** Only present conditions attached to the actual displayed offer. An RFN tag
 * confirms refundability subject to terms, NOT unconditional free cancellation. */
export function hotelCardFacts(rate:ListingRate|undefined,locale:TravelLocale):HotelCardFact[]{
 const unknown:HotelCardFact={kind:'unknown',text:copy[locale][1],tone:'neutral'};
 if(!rate||rate.reference)return [unknown];
 const facts:HotelCardFact[]=[];
 if(rate.board)facts.push({kind:'board',code:rate.board,text:boardLabel(locale,rate.board,rate.boardName),tone:['BI','HB','FB','AI','BDI','BLI','LDI','DI','LI'].includes(rate.board)?'positive':'neutral'});
 const terms=hotelTermsWords[locale];
 if(rate.nonRefundable||rate.refundable)facts.push({kind:'cancellation',text:rate.nonRefundable?terms[1]:terms[0],tone:rate.nonRefundable?'restricted':'positive'});
 if(!facts.length)facts.push(unknown);
 const payments=[...new Set(rate.payments)].filter(p=>['PROPERTY_PAY','CREDIT_CARD_SCHEDULED'].includes(p));
 if(payments.length)facts.push({kind:'payment',text:payments.map(p=>paymentLabel(locale,p)).join(' · '),tone:'positive'});
 return facts;
}
