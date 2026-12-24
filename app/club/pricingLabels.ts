import type {TravelLocale} from '@/lib/travel/i18n';
const labels:Record<TravelLocale,{inclusive:string;exclusive:string;taxNote:string;estimate:string}>={
 fr:{inclusive:'TTC',exclusive:'HT',taxNote:'Taxes applicables calculées avant le paiement.',estimate:'Équivalent local indicatif'},
 en:{inclusive:'incl. tax',exclusive:'excl. tax',taxNote:'Applicable taxes calculated before payment.',estimate:'Indicative local equivalent'},
 tr:{inclusive:'vergiler dahil',exclusive:'vergiler hariç',taxNote:'Uygulanabilir vergiler ödeme öncesinde hesaplanır.',estimate:'Tahmini yerel karşılık'},
 ar:{inclusive:'شامل الضريبة',exclusive:'غير شامل الضريبة',taxNote:'تُحسب الضرائب المطبقة قبل الدفع.',estimate:'المبلغ المحلي التقريبي'},
 ru:{inclusive:'с налогом',exclusive:'без налога',taxNote:'Применимые налоги рассчитываются до оплаты.',estimate:'Примерный эквивалент в местной валюте'},
 de:{inclusive:'inkl. Steuern',exclusive:'zzgl. Steuern',taxNote:'Anfallende Steuern werden vor der Zahlung berechnet.',estimate:'Unverbindlicher Betrag in Landeswährung'},
 es:{inclusive:'impuestos incluidos',exclusive:'sin impuestos',taxNote:'Los impuestos aplicables se calculan antes del pago.',estimate:'Equivalente local orientativo'},
 it:{inclusive:'imposte incluse',exclusive:'imposte escluse',taxNote:'Le imposte applicabili vengono calcolate prima del pagamento.',estimate:'Equivalente locale indicativo'},
 pt:{inclusive:'impostos incluídos',exclusive:'sem impostos',taxNote:'Os impostos aplicáveis são calculados antes do pagamento.',estimate:'Equivalente local indicativo'},
 zh:{inclusive:'含税',exclusive:'未含税',taxNote:'适用税费将在付款前计算。',estimate:'本地货币参考金额'},
};
export const clubPricingLabels=(locale:TravelLocale)=>labels[locale];
