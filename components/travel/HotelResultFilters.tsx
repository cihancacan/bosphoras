'use client';
import {useEffect,useMemo,useState,type ReactNode} from 'react';
import {hotelCatalogueWords} from './hotelCatalogueWords';
import {hotelSelectionWords} from './hotelSelectionWords';
import {SlidersHorizontal,Search} from 'lucide-react';
import type {TravelLocale} from '@/lib/travel/i18n';
export type FilterItem={id:string;name:string;stars:number|null;rating:number|null;price:number|null;refundable:boolean;node:ReactNode};
const words:Record<TravelLocale,readonly string[]>={
fr:['Filtres','Nom de l’hôtel','Budget total maximum','Étoiles minimum','Annulation gratuite','Avec tarif disponible','Recommandés','Prix croissant','Prix décroissant','Meilleures notes','Réinitialiser','affichés sur','Aucun résultat pour ces filtres.','Trier','Tous'],
en:['Filters','Hotel name','Maximum stay budget','Minimum stars','Free cancellation','With available rate','Recommended','Lowest price','Highest price','Top rated','Reset','shown out of','No matching hotels.','Sort','All'],
tr:['Filtreler','Otel adı','En yüksek toplam bütçe','En az yıldız','Ücretsiz iptal','Fiyatı mevcut','Önerilen','En düşük fiyat','En yüksek fiyat','En iyi puan','Sıfırla','gösterilen /','Filtreye uygun otel yok.','Sırala','Tümü'],
de:['Filter','Hotelname','Maximales Gesamtbudget','Mindestens Sterne','Kostenlose Stornierung','Mit verfügbarem Preis','Empfohlen','Niedrigster Preis','Höchster Preis','Beste Bewertungen','Zurücksetzen','von','Keine passenden Hotels.','Sortieren','Alle'],
es:['Filtros','Nombre del hotel','Presupuesto total máximo','Estrellas mínimas','Cancelación gratuita','Con tarifa disponible','Recomendados','Precio menor','Precio mayor','Mejor valorados','Restablecer','de','Sin coincidencias.','Ordenar','Todos'],
it:['Filtri','Nome hotel','Budget totale massimo','Minimo stelle','Cancellazione gratuita','Con tariffa disponibile','Consigliati','Prezzo crescente','Prezzo decrescente','Migliori voti','Reimposta','su','Nessuna corrispondenza.','Ordina','Tutti'],
pt:['Filtros','Nome do hotel','Orçamento total máximo','Mínimo de estrelas','Cancelamento gratuito','Com tarifa disponível','Recomendados','Menor preço','Maior preço','Melhor avaliação','Limpar','de','Nenhum resultado.','Ordenar','Todos'],
ru:['Фильтры','Название отеля','Максимальный бюджет','Минимум звёзд','Бесплатная отмена','С доступной ценой','Рекомендуемые','Сначала дешевле','Сначала дороже','Лучшие оценки','Сбросить','из','Нет подходящих отелей.','Сортировка','Все'],
ar:['الفلاتر','اسم الفندق','الميزانية الإجمالية القصوى','الحد الأدنى للنجوم','إلغاء مجاني','مع سعر متاح','موصى بها','الأقل سعراً','الأعلى سعراً','الأعلى تقييماً','إعادة ضبط','من','لا توجد نتائج مطابقة.','ترتيب','الكل'],
zh:['筛选','酒店名称','最高总预算','最低星级','免费取消','有可用价格','推荐','价格最低','价格最高','评分最高','重置','/','没有匹配的酒店。','排序','全部']
};
export function HotelResultFilters({items,locale,currency,cacheKey,pinnedId=''}:{items:FilterItem[];locale:TravelLocale;currency:string;cacheKey:string;pinnedId?:string}){
 const w=words[locale], selection=hotelSelectionWords[locale];const pinned=items.find(i=>i.id===pinnedId);const [name,setName]=useState(''),[budget,setBudget]=useState(''),[stars,setStars]=useState('0'),[refund,setRefund]=useState(false),[priced,setPriced]=useState(false),[sort,setSort]=useState('0'),[open,setOpen]=useState(false);
 const [restored,setRestored]=useState(false);
 useEffect(()=>{try{const v=JSON.parse(sessionStorage.getItem('bosphoras-preview-filters:'+cacheKey)||'null');if(v){setName(String(v.name||''));setBudget(String(v.budget||''));setStars(String(v.stars||'0'));setRefund(v.refund===true);setPriced(v.priced===true);setSort(String(v.sort||'0'));}}catch{}setRestored(true);},[cacheKey]);
 useEffect(()=>{if(restored)try{sessionStorage.setItem('bosphoras-preview-filters:'+cacheKey,JSON.stringify({name,budget,stars,refund,priced,sort}));}catch{}},[cacheKey,restored,name,budget,stars,refund,priced,sort]);
 const normalize=(s:string)=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const results=useMemo(()=>{let r=items.filter(i=>i.id!==pinnedId&&normalize(i.name).includes(normalize(name.trim()))&&(!budget||i.price!==null&&i.price<=Number(budget))&&(stars==='0'||i.stars!==null&&i.stars>=Number(stars))&&(!refund||i.refundable)&&(!priced||i.price!==null));
 if(sort==='1'||sort==='2')r=r.sort((a,b)=>a.price===null?b.price===null?0:1:b.price===null?-1:(a.price-b.price)*(sort==='1'?1:-1));if(sort==='3')r=r.sort((a,b)=>(b.rating??-1)-(a.rating??-1));return r;},[items,pinnedId,name,budget,stars,refund,priced,sort]);
 function reset(){setName('');setBudget('');setStars('0');setRefund(false);setPriced(false);setSort('0');}
 const field='mt-1 w-full rounded-lg border border-[#dce6e9] bg-white px-3 py-2.5 text-sm';
 return <div className="grid gap-4 lg:grid-cols-[250px_minmax(0,1fr)]">
 <aside className="self-start rounded-xl border border-[#dce6e9] bg-white p-4 lg:sticky lg:top-24"><button type="button" onClick={()=>setOpen(!open)} className="flex w-full items-center justify-between gap-2 font-semibold lg:hidden" aria-expanded={open}><span className="flex items-center gap-2"><SlidersHorizontal size={17}/>{w[0]}</span><span>{open?'−':'+'}</span></button><h2 className="hidden items-center gap-2 font-bold lg:flex"><SlidersHorizontal size={18}/>{w[0]}</h2>
 <div className={(open?'block':'hidden')+' mt-4 space-y-4 lg:block'}><label className="block text-sm font-semibold">{w[1]}<span className="relative block"><input value={name} onChange={e=>setName(e.target.value)} className={field+' pe-9'}/><Search className="absolute end-3 top-4 text-[#637782]" size={16}/></span></label>
 <label className="block text-sm font-semibold">{w[2]} ({currency})<input type="number" min="0" value={budget} onChange={e=>setBudget(e.target.value)} className={field}/></label>
 <label className="block text-sm font-semibold">{w[3]}<select value={stars} onChange={e=>setStars(e.target.value)} className={field}><option value="0">{w[14]}</option>{[1,2,3,4,5].map(n=><option value={n} key={n}>{n} ★</option>)}</select></label>
 <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={refund} onChange={e=>setRefund(e.target.checked)}/>{w[4]}</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={priced} onChange={e=>setPriced(e.target.checked)}/>{hotelCatalogueWords[locale][7]}</label><button type="button" onClick={reset} className="text-sm font-semibold text-[#BF0D51] underline">{w[10]}</button></div></aside>
 <section className="min-w-0 space-y-3"><div className="flex flex-wrap items-center justify-between gap-2"><p role="status" className="text-sm font-semibold">{results.length+(pinned?1:0)} {w[11]} {items.length}</p><label className="flex items-center gap-2 text-sm">{w[13]}<select value={sort} onChange={e=>setSort(e.target.value)} className="rounded-lg border bg-white p-2">{[6,7,8,9].map((n,i)=><option key={n} value={i}>{w[n]}</option>)}</select></label></div>{pinned&&<section className="rounded-xl border-2 border-[#BF0D51] bg-[#fff4f7] p-2"><p className="px-2 pb-2 pt-1 text-sm font-semibold text-[#9E0B43]">{selection[0]}</p>{pinned.node}</section>}{pinned&&results.length>0&&<h2 className="pt-3 text-lg font-bold">{selection[1]}</h2>}{results.length?results.map(i=><div key={i.id}>{i.node}</div>):<p className="rounded-lg border bg-white p-4">{w[12]}</p>}</section></div>;
}
