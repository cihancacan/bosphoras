'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,CalendarDays,ChevronDown,CreditCard,LockKeyhole,ShieldCheck,UsersRound,X,ExternalLink,BedDouble} from 'lucide-react';
import {HotelStars} from './HotelVisuals';
import {hotelUxWords} from './hotelUxWords';
import {listingStatusWords} from './hotelListingWords';
import {travelLocaleCodes,type TravelLocale} from '@/lib/travel/i18n';
import type {SearchRoom} from '@/lib/travel/nuiteeWidgetOccupancy';
import css from './HotelCheckout.module.css';

export type StaySummary={photo:string;city:string;stars:number|null;rating:number|null;base:number;fees:number|null;terms:string[]};
type Review={summary:StaySummary;href:string;hotel:string;locale:TravelLocale;checkin:string;checkout:string;rooms:SearchRoom[];roomNames:string[];plans:string[];amount:number;priceLabel:string;currency:string;back:string;created:number};
const copy:Record<TravelLocale,string[]>={
 fr:['Finaliser ma réservation','Votre chambre','Voyageurs et paiement','Séjour','À régler sur place','Continuer en toute sécurité','Modes de paiement','Carte bancaire','Selon votre appareil, votre pays et la devise, Nuitée peut aussi proposer Apple Pay ou Google Pay. Seuls les moyens affichés dans le formulaire sont disponibles.','Renseignez vos coordonnées et vérifiez les conditions avant de confirmer.','Ouvrir en pleine page','Retour aux chambres','Paiement sécurisé par Nuitée'],
 en:['Complete your booking','Your room','Guests and payment','Stay','Pay at property','Continue securely','Payment methods','Credit or debit card','Apple Pay or Google Pay may be offered depending on your device, country and currency. Only methods shown in the form are available.','Enter your details and review the terms before confirming.','Open full page','Back to rooms','Secure payment by Nuitée'],
 de:['Buchung abschließen','Ihr Zimmer','Gäste und Zahlung','Aufenthalt','Vor Ort zu zahlen','Sicher fortfahren','Zahlungsarten','Karte','Verfügbare Zahlungsmethoden hängen von Gerät, Land und Währung ab. Es gelten die im Formular angezeigten Optionen.','Daten eingeben und Bedingungen prüfen.','Vollseite öffnen','Zurück zu den Zimmern','Sichere Zahlung über Nuitée'],
 tr:['Rezervasyonu tamamla','Odanız','Misafirler ve ödeme','Konaklama','Tesiste ödenecek','Güvenle devam et','Ödeme yöntemleri','Banka veya kredi kartı','Geçerli ödeme seçenekleri cihazınıza, ülkenize ve para biriminize göre formda gösterilir.','Bilgilerinizi girin ve koşulları kontrol edin.','Tam sayfada aç','Odalara dön','Nuitée ile güvenli ödeme'],
 ru:['Оформление бронирования','Ваш номер','Гости и оплата','Проживание','Оплата на месте','Продолжить','Способы оплаты','Банковская карта','Доступные методы зависят от устройства, страны и валюты и указаны в форме.','Введите данные и проверьте условия.','Открыть на всю страницу','К номерам','Безопасная оплата через Nuitée'],
 ar:['إكمال الحجز','غرفتك','الضيوف والدفع','الإقامة','الدفع في الفندق','المتابعة بأمان','طرق الدفع','بطاقة مصرفية','تظهر الطرق المتاحة في النموذج حسب الجهاز والبلد والعملة.','أدخل بياناتك وراجع الشروط قبل التأكيد.','فتح الصفحة الكاملة','العودة للغرف','دفع آمن عبر Nuitée'],
 es:['Finalizar reserva','Tu habitación','Viajeros y pago','Estancia','Pago en el alojamiento','Continuar de forma segura','Formas de pago','Tarjeta','Las opciones disponibles se muestran según el dispositivo, el país y la moneda.','Introduce tus datos y revisa las condiciones.','Abrir página completa','Volver a habitaciones','Pago seguro con Nuitée'],
 it:['Completa la prenotazione','La tua camera','Ospiti e pagamento','Soggiorno','Da pagare in struttura','Continua in sicurezza','Metodi di pagamento','Carta','I metodi disponibili appaiono nel modulo in base a dispositivo, paese e valuta.','Inserisci i dati e verifica le condizioni.','Apri pagina completa','Torna alle camere','Pagamento sicuro con Nuitée'],
 pt:['Concluir reserva','Seu quarto','Hóspedes e pagamento','Estadia','Pagamento no local','Continuar com segurança','Métodos de pagamento','Cartão','As opções disponíveis aparecem no formulário conforme o dispositivo, país e moeda.','Insira os dados e verifique as condições.','Abrir página completa','Voltar aos quartos','Pagamento seguro com Nuitée'],
 zh:['完成预订','您的客房','住客与付款','住宿','到店支付','安全继续','付款方式','银行卡','可用付款方式取决于设备、国家和货币，以表单显示为准。','请填写信息并核对条款。','打开完整页面','返回客房','由 Nuitée 安全处理付款']
};
function loadStay():Review|null{
 try{
  const key=new URLSearchParams(location.search).get('stay');
  if(!key||!/^[a-f0-9-]{36}$/.test(key))return null;
  const item='hotel-review:'+key;
  const r:Review=JSON.parse(sessionStorage.getItem(item)||'null');
  if(!r||!Number.isFinite(r.created)||Date.now()-r.created>20*60*1000){sessionStorage.removeItem(item);return null;}
  const url=new URL(r.href);
  if(url.origin!=='https://booking.bosphoras.com'||url.pathname!=='/booking'||!url.searchParams.get('offerId')||!/^\/travel\/hotel\/lp[a-z0-9]+\?/i.test(r.back)||!travelLocaleCodes.includes(r.locale)||!Number.isFinite(r.amount)||!r.rooms.length||!r.summary)return null;
  return r;
 }catch{return null;}
}
export function HotelCheckout(){
 const [booking,setBooking]=useState<Review|null|undefined>(),[open,setOpen]=useState(false);
 const modal=useRef<HTMLDialogElement>(null);
 useEffect(()=>{setBooking(loadStay());},[]);
 useEffect(()=>{
  const d=modal.current;if(!open||!d)return;
  const prev=document.body.style.overflow;document.body.style.overflow='hidden';d.showModal();
  return()=>{d.close();document.body.style.overflow=prev;};
 },[open]);
 if(booking===undefined)return <main className={css.empty} aria-busy="true">Bosphoras Travel…</main>;
 if(!booking)return <main className={css.empty}><h1>Bosphoras Travel</h1><p>Cette sélection a expiré. Relancez la recherche pour actualiser les tarifs.</p><a href="/travel">Rechercher un hôtel</a></main>;
 const {hotel,locale,summary,amount,currency,rooms,roomNames,checkin,checkout,plans,priceLabel,href,back}=booking;
 const w=copy[locale],ux=hotelUxWords(locale),nights=Math.round((Date.parse(checkout)-Date.parse(checkin))/86400000);
 const money=(n:number)=>new Intl.NumberFormat(locale,{style:'currency',currency}).format(n);
 const date=(s:string)=>new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(s));
 const adults=rooms.reduce((n,r)=>n+r.adults,0),children=rooms.reduce((n,r)=>n+r.children.length,0);
 return <div className={css.shell} lang={locale} dir={locale==='ar'?'rtl':'ltr'}>
  <header className={css.top}><div><img src="/images/brand/logo-bosphoras-travel.png" alt="Bosphoras"/><span><LockKeyhole size={15}/>{w[12]}</span></div></header>
  <main className={css.main}>
   <a className={css.back} href={back}><ArrowLeft size={16}/>{w[11]}</a>
   <h1>{w[0]}</h1>
   <div className={css.grid}>
    <section className={css.hotel}>
     <div className={css.hero}>{summary.photo.startsWith('https://')&&<img src={summary.photo} alt={hotel}/>}<div><HotelStars stars={summary.stars} locale={locale}/><h2>{hotel}</h2><span>{summary.city}</span></div></div>
     <div className={css.body}>
      <div className={css.line}><CalendarDays/><div><strong>{date(checkin)} – {date(checkout)}</strong><small>{nights} {ux.nights}</small></div></div>
      <div className={css.line}><UsersRound/><strong>{adults} {ux.adults}{children>0?' · '+children+' '+ux.children:''}</strong></div>
      {rooms.map((r,i)=><div key={i} className={css.room}><div className={css.line}><BedDouble/><div><small>{rooms.length>1?ux.room+' '+(i+1):w[1]}</small><strong>{roomNames[i]}</strong><span>{plans[i]}</span><span>{summary.terms[i]}</span></div></div></div>)}
     </div>
    </section>
    <aside className={css.pay}>
     <h2>{ux.stay}</h2>
     <div className={css.row}><span>{w[3]} · {nights} {ux.nights}</span><span>{money(summary.base)}</span></div>
     {!!summary.fees&&<div className={css.row}><span>{w[4]}</span><span>{money(summary.fees)}</span></div>}
     <div className={css.total}><div><strong>{priceLabel}</strong><small>{listingStatusWords[locale][4]}</small></div><div><b>{money(amount)}</b><small>{money(amount/nights)} {listingStatusWords[locale][6]}</small></div></div>
     <h3>{w[2]}</h3><p>{w[9]}</p>
     <button className={css.go} onClick={()=>setOpen(true)}><LockKeyhole size={17}/>{w[5]}<ArrowRight size={18}/></button>
     <div className={css.safe}><ShieldCheck size={16}/>{w[12]}</div>
     <details className={css.methods}><summary>{w[6]}<ChevronDown size={16}/></summary><p>{w[8]}</p></details>
     <div className={css.badges}><span aria-label={w[7]}><CreditCard size={17}/> <b>VISA</b></span><span><i className={css.mc} aria-hidden="true"/>Mastercard</span><span>Discover</span></div>
     <div className={css.wallets}><span>Apple Pay</span><span>Google Pay</span></div>
     <small className={css.note}>{locale==='fr'?'Selon votre appareil, votre pays et la devise. Le formulaire indique les options disponibles.':w[8]}</small>
    </aside>
   </div>
  </main>
  {open&&<dialog ref={modal} className={css.dialog} onCancel={()=>setOpen(false)}>
   <div className={css.bar}><button aria-label={ux.close} onClick={()=>setOpen(false)}><X size={20}/></button><strong>{w[2]}</strong><a href={href} referrerPolicy="no-referrer">{w[10]}<ExternalLink size={15}/></a></div>
   <iframe src={href} title={w[2]} allow="payment https://booking.bosphoras.com" referrerPolicy="no-referrer"/>
  </dialog>}
 </div>;
}
