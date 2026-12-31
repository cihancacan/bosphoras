'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,CalendarDays,CreditCard,LockKeyhole,UsersRound,BedDouble} from 'lucide-react';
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
const endpoint='/api/travel/test-checkout';
async function post(data:object){
 const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 if(!response.ok)throw Error();
 return response.json();
}
export function HotelCheckout({sandbox}:{sandbox:boolean}){
 const [booking,setBooking]=useState<Review|null|undefined>();
 const [confirmation,setConfirmation]=useState('');
 const once=useRef(false);
 useEffect(()=>{
  if(once.current)return;once.current=true;
  const id=new URLSearchParams(location.search).get('testReturn');
  if(!id){setBooking(loadStay());return;}
  history.replaceState(null,'',location.pathname);
  setConfirmation('Vérification du paiement test…');
  post({action:'finish',id}).then(r=>setConfirmation('Réservation test confirmée · '+r.reference)).catch(()=>setConfirmation('Réservation test non confirmée. Aucun séjour réel réservé.'));
 },[]);
 if(confirmation)return <main className={css.empty}><h1>Bosphoras Travel</h1><p role="status">{confirmation}</p><a href="/travel">Retour</a></main>;
 if(booking===undefined)return <main className={css.empty} aria-busy="true">Bosphoras Travel…</main>;
 if(!booking)return <main className={css.empty}><h1>Bosphoras Travel</h1><p>Cette sélection a expiré. Relancez la recherche pour actualiser les tarifs.</p><a href="/travel">Rechercher un hôtel</a></main>;
 return <SinglePage booking={booking} sandbox={sandbox}/>;
}
function SinglePage({booking,sandbox}:{booking:Review;sandbox:boolean}){
 const [pending,busy]=useState(false),[code,change]=useState(''),[discount,apply]=useState(0),[alert,notify]=useState(''),[ready,mount]=useState(false);
 const form=useRef<HTMLFormElement>(null);
 const {hotel,locale,summary,amount,currency,rooms,roomNames,checkin,checkout,plans,priceLabel,href,back}=booking;
 const w=copy[locale],ux=hotelUxWords(locale),nights=Math.round((Date.parse(checkout)-Date.parse(checkin))/86400000);
 const money=(n:number)=>new Intl.NumberFormat(locale,{style:'currency',currency}).format(n);
 const date=(s:string)=>new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(s));
 const adults=rooms.reduce((n,r)=>n+r.adults,0),children=rooms.reduce((n,r)=>n+r.children.length,0);
 const fr=locale==='fr',t=(a:string,b:string)=>fr?a:b;
 const quoted={offerId:new URL(href).searchParams.get('offerId'),currency,base:summary.base,code:code.trim()};
 async function request(quote:boolean){
  if(pending||!form.current||ready)return;
  busy(true);notify('');
  try{
   if(Date.now()-booking.created>1200000)throw Error();
   if(quote){
    const r=await post({...quoted,action:'quote'});apply(summary.base-r.amount);return;
   }
   const fields=new FormData(form.current);
   const guests=rooms.map((_,i)=>({firstName:fields.get('first'+i),lastName:fields.get('last'+i)}));
   const r=await post({...quoted,action:'prepare',accepted:summary.base-discount,guests,email:fields.get('email'),phone:fields.get('phone')});
   const win=window as any;
   if(!win.LiteAPIPayment)await new Promise<void>((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://payment-wrapper.liteapi.travel/dist/liteAPIPayment.js?v=a1';
    script.onload=()=>resolve();script.onerror=reject;document.head.appendChild(script);
   });
   const sdk=new win.LiteAPIPayment({publicKey:'sandbox',appearance:{theme:'flat',variables:{colorPrimary:'#b60d4d'}},options:{business:{name:'Bosphoras Travel'}},targetElement:'#nuitee-fields',secretKey:r.secretKey,returnUrl:location.origin+location.pathname+'?testReturn='+r.id});
   mount(true);await sdk.handlePayment();
  }catch{
   mount(false);notify(quote?t('Code non validé. Le tarif reste inchangé.','Code not verified. Price unchanged.'):t('Impossible de confirmer le tarif test. Vérifiez la sélection et réessayez.','Could not verify the test rate. Check your selection and retry.'));
  }finally{busy(false);}
 }
 return <div className={css.shell} lang={locale} dir={locale==='ar'?'rtl':'ltr'}>
  <header className={css.top}><div><img src="/images/brand/logo-bosphoras-travel.png" alt="Bosphoras"/><span><LockKeyhole size={15}/>{t('Préversion · Aucun débit','Preview · No charge')}</span></div></header>
  <main className={css.main}>
   <a className={css.back} href={back}><ArrowLeft size={16}/>{w[11]}</a>
   <h1>{w[0]}</h1>
   <div className={css.grid}>
    <form ref={form} className={css.stack} onSubmit={e=>{e.preventDefault();if(sandbox&&!ready)void request(!!code.trim()&&!discount);}}>
     <fieldset className={css.pay} disabled={ready||pending}>
      <h2><UsersRound size={20}/>{t('Vos coordonnées','Contact information')}</h2>
      {rooms.map((_,i)=><div key={i}>
       {rooms.length>1&&<h3>{ux.room} {i+1}</h3>}
       <div className={css.pair}>
        <label>{t('Prénom','First name')}<input required maxLength={70} name={'first'+i} autoComplete={i?'off':'given-name'}/></label>
        <label>{t('Nom','Last name')}<input required maxLength={70} name={'last'+i} autoComplete={i?'off':'family-name'}/></label>
       </div>
      </div>)}
      <div className={css.pair}>
       <label>{t('Adresse e-mail','Email')}<input type="email" name="email" required maxLength={150} autoComplete="email"/></label>
       <label>{t('Téléphone','Phone')}<input type="tel" name="phone" required maxLength={30} autoComplete="tel" placeholder="+33 6 12 34 56 78"/></label>
      </div>
     </fieldset>
     <fieldset className={css.pay} disabled={ready||pending}>
      <label htmlFor="voucher">{t('Code promo','Promo code')}</label>
      <div className={css.promo}><input id="voucher" value={code} maxLength={80} autoComplete="off" onChange={e=>{change(e.target.value);apply(0);notify('');}} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();if(sandbox&&code.trim())void request(true);}}}/>
       <button type="button" disabled={!code.trim()||!sandbox} onClick={()=>{if(discount){apply(0);change('');}else void request(true);}}>{discount?t('Retirer','Remove'):t('Appliquer','Apply')}</button>
      </div>
      {!sandbox&&<small>{t('Validation des codes indisponible en aperçu.','Code verification unavailable in preview.')}</small>}
      {discount>0&&<p role="status">− {money(discount)}</p>}
     </fieldset>
     <section className={css.pay}>
      <h2><CreditCard size={21}/>{w[6]}</h2>
      <div className={css.badges}><span><b>VISA</b></span><span><i className={css.mc} aria-hidden="true"/>Mastercard</span><span>Discover</span></div>
      <div className={css.fields} id="nuitee-fields"/>
      {!sandbox&&<div className={css.preview}>
       <div>{t('Numéro de carte','Card number')}<span>••••　••••　••••　••••</span></div>
       <div className={css.pair}><div>{t('Expiration','Expiry')}<span>MM / {fr?'AA':'YY'}</span></div><div>CVC<span>•••</span></div></div>
       <p>{t('Aperçu uniquement. La saisie bancaire nécessite le mode test Nuitée.','Preview only. Card entry requires Nuitée test mode.')}</p>
      </div>}
      {sandbox&&<p>{t('Test Nuitée uniquement. Utilisez des coordonnées fictives et une carte de test.','Nuitée sandbox only. Use fictitious details and a test card.')}</p>}
      {alert&&<p role="alert">{alert}</p>}
      {!ready&&<button className={css.go} disabled={!sandbox||pending} type="submit"><LockKeyhole size={17}/>{pending?'…':code.trim()&&!discount?t('Vérifier le code','Verify code'):t('Afficher les champs sécurisés','Show secure fields')} · {money(summary.base-discount)}</button>}
      {ready&&<button type="button" className={css.back} onClick={()=>location.reload()}>{t('Modifier mes informations','Edit my details')}</button>}
     </section>
    </form>
    <aside className={css.hotel}>
     <div className={css.hero}>{summary.photo.startsWith('https://')&&<img src={summary.photo} alt={hotel}/>}<div><HotelStars stars={summary.stars} locale={locale}/><h2>{hotel}</h2><span>{summary.city}</span></div></div>
     <div className={css.body}>
      <div className={css.line}><CalendarDays/><div><strong>{date(checkin)} – {date(checkout)}</strong><small>{nights} {ux.nights}</small></div></div>
      <div className={css.line}><UsersRound/><strong>{adults} {ux.adults}{children>0?' · '+children+' '+ux.children:''}</strong></div>
      {rooms.map((r,i)=><div key={i} className={css.room}><div className={css.line}><BedDouble/><div><small>{rooms.length>1?ux.room+' '+(i+1):w[1]}</small><strong>{roomNames[i]}</strong><span>{plans[i]}</span><span>{summary.terms[i]}</span></div></div></div>)}
     </div>
    <div className={css.pay}>
     <h2>{ux.stay}</h2>
     <div className={css.row}><span>{w[3]} · {nights} {ux.nights}</span><span>{money(summary.base)}</span></div>
     {!!summary.fees&&<div className={css.row}><span>{w[4]}</span><span>{money(summary.fees)}</span></div>}
     {discount>0&&<div className={css.row}><span>{t('Remise','Discount')}</span><span>− {money(discount)}</span></div>}
     <div className={css.total}><div><strong>{priceLabel}</strong><small>{listingStatusWords[locale][4]}</small></div><div><b>{money(amount-discount)}</b><small>{money((amount-discount)/nights)} {listingStatusWords[locale][6]}</small></div></div>
    </div>
    </aside>
   </div>
  </main>
 </div>;
}
