'use client';
import {clubTargetAmount} from '@/lib/travel/clubPriceDisplay';
import {saveClubStay} from './ClubStayReturn';
import {sandboxBookingId,receiptStatus} from '@/lib/travel/sandboxBookingStatus';
import {createClient} from '@supabase/supabase-js';
import {trackConversion} from '@/lib/conversionAnalytics';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,CalendarDays,CreditCard,LockKeyhole,UsersRound,BedDouble} from 'lucide-react';
import {HotelStars} from './HotelVisuals';
import {hotelUxWords} from './hotelUxWords';
import {listingStatusWords} from './hotelListingWords';
import {travelLocaleCodes,type TravelLocale} from '@/lib/travel/i18n';
import type {SearchRoom} from '@/lib/travel/nuiteeWidgetOccupancy';
import css from './HotelCheckout.module.css';

export type StaySummary={clubProof?:string;address?:string;policies?:string[][];photo:string;city:string;stars:number|null;rating:number|null;base:number;fees:number|null;terms:string[]};
type Review={club?:boolean;summary:StaySummary;href:string;hotel:string;locale:TravelLocale;checkin:string;checkout:string;rooms:SearchRoom[];roomNames:string[];plans:string[];amount:number;priceLabel:string;currency:string;back:string;created:number};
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
const clubRoundingCopy:Record<TravelLocale,string>={
 fr:'Arrondi fournisseur en votre faveur :',en:'Supplier rounding in your favor:',de:'Anbieterrundung zu Ihren Gunsten:',tr:'Tedarikçi yuvarlaması lehinize:',ru:'Округление поставщика в вашу пользу:',ar:'تقريب السعر من المورد لصالحك:',es:'Redondeo del proveedor a tu favor:',it:'Arrotondamento del fornitore a tuo favore:',pt:'Arredondamento do fornecedor a seu favor:',zh:'供应商向下舍入，为您额外节省：'
};
const formCopy:Record<TravelLocale,string[]>={
 "fr": [
  "Préversion · Aucun débit",
  "Vos coordonnées",
  "Prénom",
  "Nom",
  "Adresse e-mail",
  "Téléphone",
  "Vous avez un code promo ?",
  "Retirer",
  "Appliquer",
  "Codes inactifs dans cet aperçu.",
  "Paiement indisponible sur cette préversion. Aucune carte ne sera demandée.",
  "Test uniquement. Utilisez des données fictives.",
  "Vérifier le code",
  "Afficher les champs sécurisés",
  "Modifier mes informations",
  "Remise",
  "À payer maintenant",
  "Je réserve pour un tiers",
  "Titulaire de la réservation",
  "Conditions de vente",
  "Confidentialité",
  "Vérifier le tarif",
  "Code non validé. Le tarif reste inchangé.",
  "Impossible de vérifier le tarif. Revenez aux chambres pour l’actualiser.",
  "Assistance réservation"
 ],
 "en": [
  "Preview · No charge",
  "Contact details",
  "First name",
  "Last name",
  "Email",
  "Phone",
  "Have a promo code?",
  "Remove",
  "Apply",
  "Codes unavailable in preview.",
  "Payment unavailable in preview. No card details required.",
  "Test only. Use fictitious details.",
  "Verify code",
  "Show secure fields",
  "Edit details",
  "Discount",
  "Pay now",
  "Booking for someone else",
  "Booking holder",
  "Terms of sale",
  "Privacy",
  "Check price",
  "Code not verified. Price unchanged.",
  "Unable to verify this price. Return to rooms to refresh.",
  "Booking support"
 ],
 "de": [
  "Vorschau · Keine Abbuchung",
  "Kontaktdaten",
  "Vorname",
  "Nachname",
  "E-Mail",
  "Telefon",
  "Haben Sie einen Rabattcode?",
  "Entfernen",
  "Einlösen",
  "Codes in der Vorschau inaktiv.",
  "Keine Zahlung in der Vorschau. Keine Kartendaten erforderlich.",
  "Nur Testdaten verwenden.",
  "Code prüfen",
  "Sichere Felder anzeigen",
  "Angaben ändern",
  "Rabatt",
  "Jetzt fällig",
  "Für andere buchen",
  "Buchende Person",
  "Verkaufsbedingungen",
  "Datenschutz",
  "Preis prüfen",
  "Code nicht bestätigt. Preis unverändert.",
  "Preis nicht bestätigt. Zimmer erneut aufrufen.",
  "Buchungshilfe"
 ],
 "es": [
  "Vista previa · Sin cargo",
  "Datos de contacto",
  "Nombre",
  "Apellidos",
  "Correo electrónico",
  "Teléfono",
  "¿Tienes un código promocional?",
  "Quitar",
  "Aplicar",
  "Códigos no disponibles en la vista previa.",
  "Pago no disponible. No se solicitará tarjeta.",
  "Utiliza solo datos ficticios.",
  "Verificar código",
  "Mostrar campos seguros",
  "Modificar datos",
  "Descuento",
  "A pagar ahora",
  "Reservo para otra persona",
  "Titular de la reserva",
  "Condiciones de venta",
  "Privacidad",
  "Verificar tarifa",
  "Código no validado. Precio sin cambios.",
  "Vuelve a las habitaciones para actualizar el precio.",
  "Ayuda con la reserva"
 ],
 "it": [
  "Anteprima · Nessun addebito",
  "Contatti",
  "Nome",
  "Cognome",
  "E-mail",
  "Telefono",
  "Hai un codice promozionale?",
  "Rimuovi",
  "Applica",
  "Codici non attivi in anteprima.",
  "Pagamento non disponibile. Non è richiesta la carta.",
  "Usa solo dati di prova.",
  "Verifica codice",
  "Mostra campi sicuri",
  "Modifica dati",
  "Sconto",
  "Da pagare ora",
  "Prenoto per altri",
  "Titolare della prenotazione",
  "Condizioni di vendita",
  "Privacy",
  "Verifica prezzo",
  "Codice non confermato. Prezzo invariato.",
  "Torna alle camere per aggiornare il prezzo.",
  "Assistenza prenotazioni"
 ],
 "pt": [
  "Prévia · Sem cobrança",
  "Dados de contacto",
  "Nome",
  "Apelido",
  "E-mail",
  "Telefone",
  "Tem um código promocional?",
  "Remover",
  "Aplicar",
  "Códigos indisponíveis nesta prévia.",
  "Pagamento indisponível. Não é necessário cartão.",
  "Use apenas dados fictícios.",
  "Verificar código",
  "Mostrar campos seguros",
  "Editar dados",
  "Desconto",
  "A pagar agora",
  "Reservar para outra pessoa",
  "Titular da reserva",
  "Condições de venda",
  "Privacidade",
  "Verificar preço",
  "Código não confirmado. Preço inalterado.",
  "Volte aos quartos para atualizar o preço.",
  "Ajuda com reservas"
 ],
 "ru": [
  "Предпросмотр · Без списаний",
  "Контактные данные",
  "Имя",
  "Фамилия",
  "Электронная почта",
  "Телефон",
  "Есть промокод?",
  "Удалить",
  "Применить",
  "Промокоды в демоверсии недоступны.",
  "Оплата недоступна. Данные карты не требуются.",
  "Используйте только тестовые данные.",
  "Проверить код",
  "Показать защищённые поля",
  "Изменить данные",
  "Скидка",
  "К оплате сейчас",
  "Бронирую для другого человека",
  "Заказчик",
  "Условия продажи",
  "Конфиденциальность",
  "Проверить цену",
  "Код не подтверждён. Цена не изменилась.",
  "Вернитесь к номерам для обновления цены.",
  "Помощь с бронированием"
 ],
 "tr": [
  "Önizleme · Ücret alınmaz",
  "İletişim bilgileri",
  "Ad",
  "Soyad",
  "E-posta",
  "Telefon",
  "İndirim kodunuz var mı?",
  "Kaldır",
  "Uygula",
  "Önizlemede kodlar devre dışı.",
  "Önizlemede ödeme yapılamaz. Kart bilgisi istenmez.",
  "Sadece test bilgileri kullanın.",
  "Kodu doğrula",
  "Güvenli alanları göster",
  "Bilgileri düzenle",
  "İndirim",
  "Şimdi ödenecek",
  "Başkası için rezervasyon yapıyorum",
  "Rezervasyon sahibi",
  "Satış koşulları",
  "Gizlilik",
  "Fiyatı kontrol et",
  "Kod doğrulanmadı. Fiyat değişmedi.",
  "Fiyatı yenilemek için odalara dönün.",
  "Rezervasyon desteği"
 ],
 "ar": [
  "معاينة · لا خصم",
  "بيانات الاتصال",
  "الاسم الأول",
  "اسم العائلة",
  "البريد الإلكتروني",
  "الهاتف",
  "هل لديك رمز ترويجي؟",
  "إزالة",
  "تطبيق",
  "الرموز غير متاحة في المعاينة.",
  "الدفع غير متاح في المعاينة. لن تُطلب بيانات البطاقة.",
  "استخدم بيانات تجريبية فقط.",
  "تحقق من الرمز",
  "عرض الحقول الآمنة",
  "تعديل البيانات",
  "الخصم",
  "المبلغ المستحق الآن",
  "أحجز لشخص آخر",
  "صاحب الحجز",
  "شروط البيع",
  "الخصوصية",
  "تحقق من السعر",
  "لم يتم تأكيد الرمز. لم يتغير السعر.",
  "ارجع إلى الغرف لتحديث السعر.",
  "دعم الحجز"
 ],
 "zh": [
  "预览 · 不扣款",
  "联系方式",
  "名",
  "姓",
  "电子邮件",
  "电话号码",
  "有优惠码吗？",
  "移除",
  "应用",
  "预览中无法使用优惠码。",
  "预览中无法付款，无需输入银行卡信息。",
  "请仅使用测试数据。",
  "验证优惠码",
  "显示安全支付字段",
  "修改信息",
  "优惠",
  "立即应付",
  "为他人预订",
  "预订人",
  "销售条款",
  "隐私政策",
  "核实价格",
  "优惠码未验证，价格不变。",
  "请返回客房页面刷新价格。",
  "预订帮助"
 ]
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
type ClubAuth={url:string;key:string}|null;
async function post(data:object,token?:string){
 const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data)});
 if(!response.ok)throw Error(response.status===403?'membership':'rate');
 return response.json();
}
export function HotelCheckout({sandbox,auth}:{sandbox:boolean;auth:ClubAuth}){
 const [booking,setBooking]=useState<Review|null|undefined>();
 const [receipt,setReceipt]=useState<ReturnType<typeof receiptStatus>>({status:'pending'});
 const [confirmationId,setConfirmationId]=useState('');
 const [checking,setChecking]=useState(false);
 const [stale,setStale]=useState(false);
 const once=useRef(false),statusLock=useRef(false),finishPending=useRef(false);
 const lastKey='bosphoras-sandbox-last-return';
 async function checkConfirmation(id:string,action:'finish'|'status'){
  if(statusLock.current)return;
  statusLock.current=true;setConfirmationId(id);setChecking(true);
  try{
   const result=receiptStatus(await post({action,id}));
   if(action==='finish'){
    finishPending.current=false;
    // A reload before the server response must resume the same attempt, not
    // abandon an undispatched Book. Once acknowledged, refresh is read-only.
    try{
     sessionStorage.setItem('bosphoras-sandbox-return:'+id,'1');
     sessionStorage.setItem(lastKey,id);
     const url=new URL(location.href);
     if(url.searchParams.get('testReturn')===id){
      url.searchParams.delete('testReturn');
      history.replaceState(null,'',url.pathname+url.search);
     }
    }catch{/* Keep the opaque return ID in the URL if storage is unavailable. */}
   }
   if(result.status==='pending'){setStale(true);return;}
   setReceipt(result);setStale(false);
  }catch{setStale(true);}
  finally{statusLock.current=false;setChecking(false);}
 }
 useEffect(()=>{
  if(!confirmationId||receipt.status==='cancelled')return;
  const refresh=()=>{if(!document.hidden)void checkConfirmation(confirmationId,finishPending.current?'finish':'status');};
  document.addEventListener('visibilitychange',refresh);
  const timers=receipt.status==='pending'?[5000,15000,35000,65000].map(ms=>window.setTimeout(refresh,ms)):[];
  return ()=>{document.removeEventListener('visibilitychange',refresh);timers.forEach(timer=>window.clearTimeout(timer));};
 },[confirmationId,receipt.status]);
 useEffect(()=>{
  if(once.current)return;once.current=true;
  const q=new URLSearchParams(location.search);
  const id=q.get('testReturn');
  if(id&&sandboxBookingId.test(id)){
   let seen=false;
   try{
    seen=sessionStorage.getItem('bosphoras-sandbox-return:'+id)==='1';
    sessionStorage.setItem(lastKey,id);
   }catch{}
   finishPending.current=!seen;
   void checkConfirmation(id,seen?'status':'finish');return;
  }
  if(!q.has('stay')){
   try{
    const last=sessionStorage.getItem(lastKey);
    if(last&&sandboxBookingId.test(last)){
     finishPending.current=sessionStorage.getItem('bosphoras-sandbox-return:'+last)!=='1';
     void checkConfirmation(last,finishPending.current?'finish':'status');return;
    }
   }catch{}
  }
  setBooking(loadStay());
 },[]);
 if(confirmationId){
  const pending=receipt.status==='pending',cancelled=receipt.status==='cancelled';
  return <main lang="fr" className="min-h-screen bg-[#f4f7f8] px-4 py-10 text-[#183341] sm:py-20">
   <section className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-5"><strong>Bosphoras Travel</strong><span className="text-sm text-slate-600">Test · Aucun débit réel</span></div>
    <div role="status" aria-live="polite" className="py-6">
     <h1 className="text-2xl font-semibold">{pending?(checking?'Vérification en cours…':'Confirmation en attente'):cancelled?'Réservation annulée':stale?'Dernier statut connu':'Réservation confirmée'}</h1>
     {receipt.status!=='pending'&&<p className="mt-3 break-all">Référence Nuitée <strong className="select-all">{receipt.reference}</strong></p>}
     {pending&&<p className="mt-3 break-all text-xs text-slate-600">Référence de suivi <strong className="select-all">BSP-SANDBOX-{confirmationId}</strong></p>}
     <p className="mt-3 text-sm leading-6 text-slate-600">{pending?'Ne relancez pas le paiement. Si le statut reste en attente, contactez l’assistance.':cancelled?'Ce séjour de test a été annulé. Ce document ne permet pas de séjourner à l’hôtel.':stale?'Réservation précédemment confirmée. Le statut actuel est indisponible. Vérifiez-le avant toute nouvelle réservation.':'Conservez cette référence pour le suivi. Cette confirmation de test ne vaut pas bon de séjour.'}</p>
    </div>
    {!cancelled&&<button type="button" disabled={checking} className="min-h-12 w-full rounded-xl bg-[#b60d4d] px-4 py-3 font-semibold text-white disabled:opacity-60" onClick={()=>void checkConfirmation(confirmationId,finishPending.current?'finish':'status')}>{checking?'Vérification…':'Actualiser le statut'}</button>}
    <div className="mt-5 flex flex-wrap justify-between gap-4 text-sm underline"><a href="mailto:vip.support@nuitee.com">Contacter l’assistance</a><a href="/voyages?service=hotels">Retour aux hôtels</a></div>
   </section>
  </main>;
 }
 if(booking===undefined)return <main className={css.empty} aria-busy="true">Bosphoras Travel…</main>;
 if(!booking)return <main className={css.empty}><h1>Bosphoras Travel</h1><p>Cette sélection a expiré. Relancez la recherche pour actualiser les tarifs.</p><a href="/travel">Rechercher un hôtel</a></main>;
 return <SinglePage auth={auth} booking={booking} sandbox={sandbox}/>;
}
function SinglePage({booking,sandbox,auth}:{booking:Review;sandbox:boolean;auth:ClubAuth}){
 const [pending,busy]=useState(false),[code,change]=useState(''),[discount,apply]=useState(0),[alert,notify]=useState(''),[ready,mount]=useState(false);
 const [club,selectClub]=useState(!!booking.club&&!!booking.summary.clubProof);
 const [penalties,setPenalties]=useState<(number|null)[][]>([]);
 const [issue,setIssue]=useState('');
 const form=useRef<HTMLFormElement>(null);
 const {hotel,locale,summary,amount,currency,rooms,roomNames,checkin,checkout,plans,priceLabel,href,back}=booking;
 const target=clubTargetAmount(amount,currency);
 const estimate=club&&!discount&&!issue?target:null;
 const shownTotal=estimate??(amount-discount);
 const roundingBenefit=club&&discount>0&&target!==null?Number((target-shownTotal).toFixed(6)):0;
 const w=copy[locale],ux=hotelUxWords(locale),nights=Math.round((Date.parse(checkout)-Date.parse(checkin))/86400000);
 const money=(n:number)=>new Intl.NumberFormat(locale,{style:'currency',currency}).format(n);
 const date=(s:string)=>new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(s));
 const adults=rooms.reduce((n,r)=>n+r.adults,0),children=rooms.reduce((n,r)=>n+r.children.length,0);
 const fr=locale==='fr',labels=formCopy[locale];
 const [third,setThird]=useState(false), [expired,expire]=useState(false);
 const lock=useRef(false);
 useEffect(()=>{
  const timer=setTimeout(()=>expire(true),Math.max(0,booking.created+1200000-Date.now()));
  return ()=>clearTimeout(timer);
 },[booking.created]);
 const enabled=sandbox&&summary.fees!==null&&!expired;
 const nightLabel=fr&&nights===1?'nuit':ux.nights;
 function edit(){
  document.getElementById('nuitee-fields')?.replaceChildren();
  mount(false);notify('');
 }

 useEffect(()=>{trackConversion('hotel_checkout_view',{service_id:'hotels',language:locale});},[locale]);
 const quoted={club,demo:club&&!auth,proof:club?summary.clubProof:undefined,fees:summary.fees,offerId:new URL(href).searchParams.get('offerId'),currency,base:summary.base,code:code.trim()};
 function choose(next:boolean){
  if(ready||pending||next===club)return;
  selectClub(next);change('');apply(0);notify('');setIssue('');
  const key=new URLSearchParams(location.search).get('stay');
  try{if(key)sessionStorage.setItem('hotel-review:'+key,JSON.stringify({...booking,club:next}));}catch{}
 }
 async function request(quote:boolean){
  if(!enabled||lock.current||!form.current||ready)return;lock.current=true;
  busy(true);notify('');
  try{
   if(Date.now()-booking.created>1200000)throw Error();
   let token:string|undefined;
   if(club&&auth){
    const client=createClient(auth.url,auth.key,{auth:{storageKey:'bosphoras-club-preview-session',persistSession:true,autoRefreshToken:false,detectSessionInUrl:false}});
    token=(await client.auth.getSession()).data.session?.access_token;
    if(!token)throw Error('membership');
    setIssue('');
   }
   if(quote){
    const r=await post({...quoted,action:'quote'},token);trackConversion('hotel_voucher_applied',{service_id:'hotels',language:locale});setPenalties(r.penalties||[]);apply(summary.base-r.amount);return;
   }
   const fields=new FormData(form.current);
   const guests=rooms.map((_,i)=>({firstName:fields.get('first'+i),lastName:fields.get('last'+i)}));
   const r=await post({...quoted,action:'prepare',accepted:Number((summary.base-discount).toFixed(6)),guests,holder:third?{firstName:fields.get("bookFirst"),lastName:fields.get("bookLast")}:undefined,email:fields.get('email'),phone:fields.get('phone')},token);
   const win=window as any;
   if(!win.LiteAPIPayment)await new Promise<void>((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://payment-wrapper.liteapi.travel/dist/liteAPIPayment.js?v=a1';
    const timeout=setTimeout(()=>reject(Error()),15000);script.onload=()=>{clearTimeout(timeout);resolve();};script.onerror=reject;document.head.appendChild(script);
   });
   const sdk=new win.LiteAPIPayment({publicKey:'sandbox',appearance:{theme:'flat',variables:{colorPrimary:'#b60d4d'}},options:{business:{name:'Bosphoras Travel'}},targetElement:'#nuitee-fields',secretKey:r.secretKey,returnUrl:location.origin+location.pathname+'?testReturn='+r.id});
   trackConversion('hotel_payment_start',{service_id:'hotels',language:locale});mount(true);await sdk.handlePayment();
  }catch(error){
   if(club){edit();apply(0);setIssue(error instanceof Error?error.message:'rate');return;}
   if(!quote)trackConversion('hotel_payment_setup_error',{service_id:'hotels',language:locale});edit();if(quote){change('');apply(0);}notify(quote?labels[22]:labels[23]);
  }finally{lock.current=false;busy(false);}
 }
 // Automatically verify membership on return or when selecting Club; payment still
 // requires the user to confirm the verified amount.
 useEffect(()=>{if(club&&auth&&enabled&&!discount&&!ready)void request(true);},[club,auth,enabled]);
 return <div className={css.shell} lang={locale} dir={locale==='ar'?'rtl':'ltr'}>
  <header className={css.top}><div><img src="/images/brand/logo-bosphoras-travel.png" alt="Bosphoras"/><span><LockKeyhole size={15}/>{labels[0]}</span></div></header>
  <main className={css.main}>
   <a className={css.back} href={back}><ArrowLeft size={16}/>{w[11]}</a>
   <h1>{w[0]}</h1>
   <div className={css.grid}>
    <form id="bookingDetails" ref={form} className={css.stack} onSubmit={e=>{e.preventDefault();if(enabled&&!ready)void request((club||!!code.trim())&&!discount);}}>
     {sandbox&&<section className={css.pay}>
      <h2>{fr?'Votre tarif':'Your rate'}</h2>
      <div className="grid gap-2 sm:grid-cols-2">
       <button type="button" disabled={pending||ready} aria-pressed={!club} className="rounded-xl border p-3 text-start text-sm aria-pressed:border-[#bf0d51] aria-pressed:bg-[#fff4f8]" onClick={()=>choose(false)}><strong>{fr?'Accès gratuit':'Free access'}</strong><br/>{fr?'Sans abonnement':'No subscription'} · {money(amount)}</button>
       <button type="button" disabled={pending||ready||!summary.clubProof} aria-pressed={club} className="rounded-xl border p-3 text-start text-sm aria-pressed:border-[#bf0d51] aria-pressed:bg-[#fff4f8]" onClick={()=>choose(true)}><strong>Bosphoras Club −10 %</strong><br/>{!summary.clubProof?(fr?'Offre non éligible':'Not eligible'):discount&&club?money(shownTotal):!auth?(fr?'Profil de test':'Test profile'):fr?'Membres actifs':'Active members'}</button>
      </div>
      {club&&!discount&&<div className="mt-3 space-y-2 text-sm">
       <p role="status">{issue==='membership'?(fr?'Une adhésion active est nécessaire.':'Active membership required.'):issue?(fr?'La remise n’a pas pu être confirmée pour cette formule. Aucun paiement effectué.':'This discount could not be confirmed. No payment made.'):!auth?(fr?'Démonstration Club · Aucun abonnement ni débit réel.':'Club demo · No subscription or real charge.'):fr?'Vérifiez votre adhésion et le prix avant de poursuivre.':'Check membership and price before continuing.'}</p>
       <button type="button" className="min-h-11 rounded-lg bg-[#183341] px-4 font-semibold text-white" disabled={!enabled||pending} onClick={()=>void request(true)}>{pending?'…':!auth?(fr?'Tester les −10 %':'Test 10% off'):fr?'Appliquer mes −10 %':'Apply my 10% discount'}</button>
       {auth&&<a className="block py-2 font-semibold text-[#bf0d51]" onClick={()=>saveClubStay()} href={'/club/dashboard?lang='+locale+'&resumeStay=1'}>{fr?'Se connecter au Club':'Club sign-in'}</a>}
      </div>}
      {club&&discount>0&&<div role="status" className="mt-2 space-y-1 text-sm"><p className="font-semibold text-green-800">{fr?'Remise Club vérifiée':'Club discount verified'} · −{money(discount)}</p>{roundingBenefit>0&&<p className="text-[#637782]">{clubRoundingCopy[locale]} −{money(roundingBenefit)}. {money(target!)} → {money(shownTotal)}</p>}</div>}
     </section>}
     <fieldset className={css.pay} disabled={ready||pending||expired}>
      <h2><UsersRound size={20}/>{labels[1]}</h2>
      <label className={css.toggle}><input type="checkbox" checked={third} onChange={e=>setThird(e.target.checked)}/>{labels[17]}</label>
      {third&&<div><h3>{labels[18]}</h3><div className={css.pair}>
       <label>{labels[2]}<input name="bookFirst" required maxLength={70} autoComplete="given-name"/></label>
       <label>{labels[3]}<input name="bookLast" required maxLength={70} autoComplete="family-name"/></label>
      </div></div>}
      {rooms.map((_,i)=><div key={i}>
       {(rooms.length>1||third)&&<h3>{ux.room} {i+1}</h3>}
       <div className={css.pair}>
        <label>{labels[2]}<input required maxLength={70} name={'first'+i} autoComplete={i||third?'off':'given-name'}/></label>
        <label>{labels[3]}<input required maxLength={70} name={'last'+i} autoComplete={i||third?'off':'family-name'}/></label>
       </div>
      </div>)}
      <div className={css.pair}>
       <label>{labels[4]}<input type="email" name="email" required maxLength={150} autoComplete="email"/></label>
       <label>{labels[5]}<input type="tel" name="phone" dir="ltr" minLength={7} pattern="[+]([ ]*[0-9]){6,15}[ ]*"  required maxLength={30} autoComplete="tel" placeholder={{fr:'+33',en:'+44',tr:'+90',ar:'+966',de:'+49',es:'+34',pt:'+351',it:'+39',ru:'+7',zh:'+86'}[locale]+' …'}/></label>
      </div>
     </fieldset>
     {!club&&<details className={css.promoBox}><summary>{labels[6]}{discount>0?' − '+money(discount):''}</summary>
      <fieldset disabled={!enabled||ready||pending}><label htmlFor="voucher" className="sr-only">{labels[6]}</label>
      <div className={css.promo}><input id="voucher" value={code} maxLength={80} autoComplete="off" onChange={e=>{change(e.target.value);apply(0);notify('');}} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();if(enabled&&code.trim())void request(true);}}}/>
       <button type="button" disabled={!code.trim()||!sandbox} onClick={()=>{if(discount){apply(0);change('');}else void request(true);}}>{discount?labels[7]:labels[8]}</button>
      </div>
      {!enabled&&<small>{labels[9]}</small>}
      {discount>0&&<p role="status">− {money(discount)}</p>}
     </fieldset></details>}
     <section className={css.pay}>
      <h2><CreditCard size={21}/>{w[6]}</h2>
      <div className={css.safe}><LockKeyhole size={16}/>{w[12]}</div>
      <div className={css.fields} id="nuitee-fields" hidden={expired}/>
      {expired?<a href={back} className={css.back}>{labels[23]}</a>:!enabled?<p role="status">{summary.fees===null?ux.partial:labels[10]}</p>:<p>{labels[11]}</p>}
      {alert&&<p role="alert">{alert}</p>}
      {enabled&&!ready&&(!club||discount>0)&&<button className={css.go} disabled={pending} type="submit"><LockKeyhole size={17}/>{pending?'…':code.trim()&&!discount?labels[12]:labels[13]} · {money(summary.base-discount)}</button>}
      {ready&&!expired&&<button type="button" className={css.back} onClick={edit}>{labels[14]}</button>}
      <div className={css.links}><a href="mailto:vip.support@nuitee.com">{labels[24]}</a><a href="/cgv" target="_blank" rel="noreferrer">{labels[19]}</a><a href="/confidentialite" target="_blank" rel="noreferrer">{labels[20]}</a></div>
     </section>
    </form>
    <aside className={css.hotel}>
     <div className={css.hero}>{summary.photo.startsWith('https://')&&<img src={summary.photo} alt={hotel}/>}<div><HotelStars stars={summary.stars} locale={locale}/><h2>{hotel}</h2><span>{summary.city}</span></div></div>
     <div className={css.body}>
      {summary.address&&<small>{summary.address}</small>}
      <div className={css.line}><CalendarDays/><div><strong>{date(checkin)} – {date(checkout)}</strong><small>{nights} {nightLabel}</small></div></div>
      <div className={css.line}><UsersRound/><strong>{adults} {fr&&adults===1?'adulte':ux.adults}{children>0?' · '+children+' '+(fr&&children===1?'enfant':ux.children):''}</strong></div>
      {rooms.map((r,i)=><div key={i} className={css.room}><div className={css.line}><BedDouble/><div><small>{rooms.length>1?ux.room+' '+(i+1):w[1]}</small><strong>{roomNames[i]}</strong><span>{plans[i]}</span><span>{summary.terms[i]}</span>{summary.policies?.[i]?.map((text,j)=><small className={css.penalty} key={j}>{club&&discount>0&&penalties[i]?.[j]!=null?text.replace(/ · [^·]+$/,' · '+money(penalties[i][j]!)):text}</small>)}</div></div></div>)}
     </div>
    <div className={css.pay}>
     <h2>{ux.stay}</h2>
     {club||discount>0?<div className={css.row}><span>{listingStatusWords[locale][4]}</span><span>{money(summary.base)}</span></div>:<div className={css.row}><span>{summary.fees===null?w[3]:labels[16]}</span><span>{money(summary.base)}</span></div>}
     {discount>0&&<div className={css.row}><span>{club?(roundingBenefit>0?(fr?'Économie Club':'Club saving'):'Club −10 %'):labels[15]}</span><span>− {money(discount)}</span></div>}
     {discount>0&&!!summary.fees&&<div className={css.row}><span>{labels[16]}</span><span>{money(summary.base-discount)}</span></div>}
     {!!summary.fees&&<div className={css.row}><span>{w[4]}</span><span>{money(summary.fees)}</span></div>}
     <div className={css.total}><div><strong>{estimate!=null?(fr?'Prix Club estimé · à vérifier':'Estimated Club price · pending verification'):club&&!discount?(fr?'Tarif public avant remise':'Public rate before discount'):club?(fr?'Total Club':'Club total'):priceLabel}</strong>{!club&&!discount&&<small>{listingStatusWords[locale][4]}</small>}</div><div><b>{money(shownTotal)}</b><small>{money(shownTotal/nights)} {listingStatusWords[locale][6]}</small></div></div>
    </div>
    </aside>
   </div>
  </main>
 </div>;
}
