import type {TravelLocale} from './i18n';

export const promotionKeys = ['black_friday','cyber_monday','sales','christmas','new_year','summer','winter','spring','autumn','easter','ramadan','eid','valentine','early_booking','last_minute','flash','weekend','exclusive','custom','bosalgo_detected','bosalgo_locked'] as const;
export type PromotionKey=typeof promotionKeys[number];
const names:Record<TravelLocale,readonly string[]>={
 fr:['Black Friday','Cyber Monday','Soldes','Noël','Nouvel An','Vacances d’été','Vacances d’hiver','Vacances de printemps','Vacances d’automne','Pâques','Ramadan','Aïd','Saint-Valentin','Réservation anticipée','Dernière minute','Offre flash','Offre week-end','Offre exclusive','Personnalisée','Prix détecté par BosAlgo™','Prix bloqué par BosAlgo™'],
 en:['Black Friday','Cyber Monday','Sale','Christmas','New Year','Summer holidays','Winter holidays','Spring break','Autumn holidays','Easter','Ramadan','Eid','Valentine’s Day','Early booking','Last minute','Flash sale','Weekend offer','Exclusive offer','Custom','Price detected by BosAlgo™','Price locked by BosAlgo™'],
 de:['Black Friday','Cyber Monday','Sale','Weihnachten','Neujahr','Sommerferien','Winterferien','Frühlingsferien','Herbstferien','Ostern','Ramadan','Eid','Valentinstag','Frühbucher','Last Minute','Blitzangebot','Wochenendangebot','Exklusivangebot','Individuell','Von BosAlgo™ entdeckter Preis','Preis gesichert durch BosAlgo™'],
 tr:['Black Friday','Cyber Monday','İndirim','Noel','Yılbaşı','Yaz tatili','Kış tatili','Bahar tatili','Sonbahar tatili','Paskalya','Ramazan','Bayram','Sevgililer Günü','Erken rezervasyon','Son dakika','Flaş fırsat','Hafta sonu','Özel teklif','Özel etiket','BosAlgo™ tarafından bulunan fiyat','BosAlgo™ ile fiyat sabitlendi'],
 es:['Black Friday','Cyber Monday','Rebajas','Navidad','Año Nuevo','Vacaciones de verano','Vacaciones de invierno','Vacaciones de primavera','Vacaciones de otoño','Pascua','Ramadán','Eid','San Valentín','Reserva anticipada','Última hora','Oferta flash','Fin de semana','Oferta exclusiva','Personalizada','Precio detectado por BosAlgo™','Precio bloqueado por BosAlgo™'],
 it:['Black Friday','Cyber Monday','Saldi','Natale','Capodanno','Vacanze estive','Vacanze invernali','Vacanze primaverili','Vacanze autunnali','Pasqua','Ramadan','Eid','San Valentino','Prenota prima','Ultimo minuto','Offerta lampo','Weekend','Offerta esclusiva','Personalizzata','Prezzo individuato da BosAlgo™','Prezzo bloccato da BosAlgo™'],
 pt:['Black Friday','Cyber Monday','Saldos','Natal','Ano Novo','Férias de verão','Férias de inverno','Férias de primavera','Férias de outono','Páscoa','Ramadã','Eid','Dia dos Namorados','Reserva antecipada','Última hora','Oferta relâmpago','Fim de semana','Oferta exclusiva','Personalizada','Preço encontrado pelo BosAlgo™','Preço bloqueado pela BosAlgo™'],
 ru:['Чёрная пятница','Киберпонедельник','Распродажа','Рождество','Новый год','Летние каникулы','Зимние каникулы','Весенние каникулы','Осенние каникулы','Пасха','Рамадан','Ид','День влюблённых','Раннее бронирование','Горящее предложение','Флеш-акция','Выходные','Эксклюзивное предложение','Свой вариант','Цена найдена BosAlgo™','Цена зафиксирована BosAlgo™'],
 ar:['الجمعة السوداء','الاثنين الإلكتروني','تخفيضات','عيد الميلاد','رأس السنة','عطلة الصيف','عطلة الشتاء','عطلة الربيع','عطلة الخريف','عيد الفصح','رمضان','العيد','عيد الحب','حجز مبكر','اللحظة الأخيرة','عرض سريع','عرض نهاية الأسبوع','عرض حصري','مخصص','سعر رصده BosAlgo™','سعر مثبت بواسطة BosAlgo™'],
 zh:['黑色星期五','网络星期一','特惠','圣诞节','新年','暑假','寒假','春假','秋假','复活节','斋月','开斋节','情人节','早鸟优惠','最后一分钟','限时优惠','周末优惠','专属优惠','自定义','BosAlgo™ 发现的价格','BosAlgo™ 锁定价格'],
};
export const promotionLocales=['fr','en','de','tr','es','it','pt','ru','ar','zh'] as const;
export type CustomPromotionLabels=Record<TravelLocale,string>;
export function validateCustomLabels(input:unknown,source:string):CustomPromotionLabels|null{
 if(!input||typeof input!=='object'||Array.isArray(input)||!source.trim())return null;
 const raw=input as Record<string,unknown>;
 const result={} as CustomPromotionLabels;
 for(const locale of promotionLocales){
  const value=raw[locale];
  if(typeof value!=='string'||!value.trim()||value.trim().length>100||/[\r\n<>]/.test(value))return null;
  result[locale]=value.trim();
 }
 return result.fr===source.trim()?result:null;
}
export function promotionLabel(key:string,locale:TravelLocale,custom='',localized?:Partial<CustomPromotionLabels>){
 if(key==='custom'&&custom.trim())return localized?.[locale]?.trim()||(locale==='fr'?custom.trim():'');
 const index=promotionKeys.indexOf(key as PromotionKey);return index<0?'':names[locale][index];
}
export function badgeTextColor(color:string){
 if(!/^#[0-9a-fA-F]{6}$/.test(color))return '#ffffff';
 const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]>.179?'#111111':'#ffffff';
}
export function offerTotals(reference:string,sale:string,percent:string,unit:'night'|'stay',mode:'price'|'percent'){
 const factor=unit==='night'?3:1;
 const amount=(s:string)=>s.trim()!==''&&Number.isFinite(Number(s))?Math.round(Number(s)*100)*factor:NaN;
 const ref=amount(reference);
 const pct=percent.trim()===''?NaN:Number(percent);
 const reduced=mode==='percent'&&Number.isFinite(pct)&&pct>=0&&pct<100?Math.round(ref*(1-pct/100)):mode==='price'?amount(sale):NaN;
 return {reference:ref,sale:reduced,percent:ref>0?100*(ref-reduced)/ref:NaN,valid:Number.isSafeInteger(ref)&&Number.isSafeInteger(reduced)&&ref>0&&ref<=100000000&&reduced>0&&reduced<=ref};
}

export const priceLockCopy:Record<TravelLocale,string>={fr:'Prix bloqué jusqu’au',en:'Price locked until',de:'Preis gesichert bis',tr:'Fiyatın sabit olduğu tarih',es:'Precio bloqueado hasta',it:'Prezzo bloccato fino al',pt:'Preço bloqueado até',ru:'Цена зафиксирована до',ar:'السعر مثبت حتى',zh:'价格锁定至'};
