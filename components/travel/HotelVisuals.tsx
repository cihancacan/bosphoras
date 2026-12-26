import {Star,Wifi,CarFront,Utensils, Waves, Dumbbell,AirVent, Coffee,ShowerHead,Accessibility, PawPrint, Wine, BedDouble, Shirt, Monitor, ShieldCheck, Sparkles, Bus, Plane, BriefcaseBusiness,CheckCircle2,ChevronDown,MapPin, Clock, type LucideIcon} from 'lucide-react';
import type {SelectHTMLAttributes} from 'react';
import type {TravelLocale} from '@/lib/travel/i18n';
const review:Record<TravelLocale,string>={fr:'avis',en:'reviews',tr:'yorum',de:'Bewertungen',es:'opiniones',it:'recensioni',pt:'avaliações',ru:'отзывов',ar:'تقييمات',zh:'条评价'};
const starText:Record<TravelLocale,string>={fr:'étoiles',en:'stars',tr:'yıldız',de:'Sterne',es:'estrellas',it:'stelle',pt:'estrelas',ru:'звёзд',ar:'نجوم',zh:'星'};
export function HotelStars({stars,locale='en'}:{stars:number|null|undefined;locale?:TravelLocale}){
 if(stars==null||!Number.isFinite(stars)||stars<=0)return null;
 return <span aria-label={stars+' '+starText[locale]} className="inline-flex items-center gap-0.5 text-[#b58a37]">{Array.from({length:Math.floor(Math.min(5,stars))},(_,i)=><Star key={i} size={14} strokeWidth={1.5} fill="currentColor" aria-hidden="true"/>)}</span>;
}
export function HotelRating({rating,count,locale}:{rating?:number|null;count?:number|null;locale:TravelLocale}){
 if(rating==null)return null;
 return <span className="inline-flex min-w-0 flex-wrap items-center gap-2"><span className="inline-flex min-h-7 min-w-9 items-center justify-center gap-1 rounded-lg bg-[#163c35] px-2 py-1 text-xs font-extrabold tabular-nums text-white"><Star size={12} fill="currentColor" aria-hidden="true"/>{new Intl.NumberFormat(locale,{maximumFractionDigits:1}).format(rating)}</span>{count!=null&&<span className="text-xs font-medium text-[#64748b]">{new Intl.NumberFormat(locale).format(count)} {review[locale]}</span>}</span>;
}
export function AmenityIcon({name,size=17}:{name:string;size?:number}){
 const n=name.toLowerCase();let Icon:LucideIcon=CheckCircle2;
 const icons:[RegExp,LucideIcon][]=[[/wi.?fi|internet|wireless|интернет|无线/,Wifi],[/parking|garage|otopark|парков|停车/,CarFront],[/pool|piscine|havuz|бассейн|泳池/,Waves],[/breakfast|petit.déjeuner|kahvalt|завтрак|早餐|coffee|café/,Coffee],[/restaurant|dining|food|cuisine|restoran|餐厅/,Utensils],[/fitness|gym|sport|спортив/,Dumbbell],[/spa|sauna|massage|wellness|bien.être/,Sparkles],[/air condition|climatisation|klima|кондицион|空调/,AirVent],[/shower|bath|douche|bain|banyo|浴/,ShowerHead],[/accessible|wheelchair|handicap|engelli/,Accessibility],[/pet|animal|домашн|宠物/,PawPrint],[/bar|wine|lounge/,Wine],[/laundry|blanchisserie|çamaşır/,Shirt],[/television|tv|écran/,Monitor],[/safe|security|coffre/,ShieldCheck],[/airport|aéroport|havaliman/,Plane],[/shuttle|transfer|navette/,Bus],[/business|meeting|conference|réunion/,BriefcaseBusiness],[/bed|lit|yatak/,BedDouble],[/24.hour|24h|reception|réception/,Clock]];
 for(const [pattern,component] of icons)if(pattern.test(n)){Icon=component;break;}
 return <Icon size={size} className="shrink-0 text-[#47636e]" strokeWidth={1.7} aria-hidden="true"/>;
}
export function HotelSelect({className='',children,...props}:SelectHTMLAttributes<HTMLSelectElement>){
 return <span className="relative block min-w-0"><select {...props} className={className+' appearance-none !pe-9'}>{children}</select><ChevronDown size={16} className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-[#64748b]" aria-hidden="true"/></span>;
}

export function BoardIcon({code,size=16,className=''}:{code:string;size?:number;className?:string}){
 const Icon=code==='RO'?BedDouble:code==='BI'?Coffee:code==='AI'?Wine:Utensils;
 return <Icon size={size} strokeWidth={1.8} className={'shrink-0 '+className} aria-hidden="true"/>;
}
