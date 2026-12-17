import type {TravelLocale} from './i18n';
export const competitorSources=['expedia','hotels','booking'] as const;
export type CompetitorSource=typeof competitorSources[number];
export type ManualCompetitor={source:CompetitorSource;totalMinor:number};
export const competitorNames:Record<CompetitorSource,string>={expedia:'Expedia',hotels:'Hotels.com',booking:'Booking.com'};
// Published wordmarks, used only to identify the compared providers.
export const competitorLogos:Record<CompetitorSource,string>={
 expedia:'https://upload.wikimedia.org/wikipedia/commons/3/3b/Expedia_Logo_2023.svg',
 hotels:'https://upload.wikimedia.org/wikipedia/commons/5/52/Hotels_Product_Logo_Full_Colour_Dark_Blue_2025.png',
 booking:'https://upload.wikimedia.org/wikipedia/commons/d/dd/Booking.com_Logo.svg',
};
export const comparisonCopy:Record<TravelLocale,{our:string;observed:string;notice:string}>={
 fr:{our:'Notre tarif',observed:'Prix relevés le',notice:'Même séjour, prix relevés manuellement. Tarifs et disponibilité susceptibles de changer.'},
 en:{our:'Our price',observed:'Prices checked on',notice:'Same stay, manually checked prices. Prices and availability may change.'},
 de:{our:'Unser Preis',observed:'Preise erfasst am',notice:'Gleicher Aufenthalt, manuell erfasste Preise. Preise und Verfügbarkeit können sich ändern.'},
 tr:{our:'Bizim fiyatımız',observed:'Fiyat kontrol tarihi',notice:'Aynı konaklama, manuel fiyat kontrolü. Fiyatlar ve müsaitlik değişebilir.'},
 es:{our:'Nuestro precio',observed:'Precios consultados el',notice:'Misma estancia, precios consultados manualmente. Precios y disponibilidad pueden variar.'},
 it:{our:'Il nostro prezzo',observed:'Prezzi rilevati il',notice:'Stesso soggiorno, prezzi rilevati manualmente. Prezzi e disponibilità possono variare.'},
 pt:{our:'Nosso preço',observed:'Preços consultados em',notice:'Mesma estadia, preços consultados manualmente. Preços e disponibilidade podem mudar.'},
 ru:{our:'Наша цена',observed:'Цены проверены',notice:'Тот же период проживания, цены проверены вручную. Цены и наличие могут измениться.'},
 ar:{our:'سعرنا',observed:'تم رصد الأسعار في',notice:'نفس الإقامة، أسعار مرصودة يدوياً. قد تتغير الأسعار والتوافر.'},
 zh:{our:'我们的价格',observed:'价格查询日期',notice:'相同住宿日期，人工查询价格。价格及空房情况可能变化。'}
};
export function inputStayMinor(value:string,unit:'night'|'stay'):number|null{
 if(!value.trim())return null;
 const number=Number(value);
 const minor=Math.round(number*100)*(unit==='night'?3:1);
 return Number.isSafeInteger(minor)&&minor>0&&minor<=100000000?minor:null;
}
