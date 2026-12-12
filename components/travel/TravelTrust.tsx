import { ShieldCheck, MailCheck, Headphones, Globe2, ArrowRight, ChevronDown, Radar, Scale, Layers3, LockKeyhole } from 'lucide-react';
import Link from 'next/link';
import { travelHref, type TravelLocale } from '@/lib/travel/i18n';
import { whyTravelCopy } from './whyTravelCopy';
import { bosAlgoHomeCopy } from '@/lib/travel/collectionPresentation';
import { reservationSupportId } from './NuiteeBookingSupport';
import { TravelMarketPhone } from './TravelMarketIdentity';

type TrustCopy={label:string;items:string[][];headline:string;intro:string;help:string;faqTitle:string;faq:string[][]};
export const trustCopy:Record<TravelLocale,TrustCopy>={
  "fr": {
    "label": "Les avantages Bosphoras",
    "items": [
      [
        "Tarifs privilégiés",
        "Comparez le même voyage, au même niveau de prestations."
      ],
      [
        "Réservations flexibles",
        "Modifications et remboursements selon votre offre."
      ],
      [
        "Assistance 24/7",
        "Avant, pendant et après votre voyage."
      ],
      [
        "Réseau international",
        "Des hôtels et des vols dans le monde entier."
      ]
    ],
    "headline": "Payez moins. Voyagez l’esprit tranquille.",
    "intro": "Nous privilégions des marges réduites pour rendre le voyage plus accessible, sans renoncer à la qualité du service.",
    "help": "Assistance réservation",
    "faqTitle": "Votre tranquillité fait partie du voyage.",
    "faq": [
      [
        "Un changement de programme ?",
        "Les possibilités de modification, d’annulation et de remboursement dépendent des conditions de votre réservation. Vérifiez-les avant de réserver."
      ],
      [
        "Un problème avec votre chambre ?",
        "Si votre chambre ne correspond pas à votre réservation, contactez le service d’assistance de notre partenaire dès que possible avec votre référence de réservation. Il vous aidera à rechercher une solution."
      ],
      [
        "Une demande de remboursement ?",
        "Le service d’assistance peut examiner votre demande selon les conditions applicables. Le remboursement et son délai dépendent de votre offre et de la situation."
      ]
    ]
  },
  "en": {
    "label": "The Bosphoras advantage",
    "items": [
      [
        "Preferred rates",
        "Compare the same trip with equivalent inclusions."
      ],
      [
        "Flexible bookings",
        "Changes and refunds subject to your booking terms."
      ],
      [
        "24/7 support",
        "Before, during and after your trip."
      ],
      [
        "International network",
        "Hotels and flights worldwide."
      ]
    ],
    "headline": "Spend less. Travel with peace of mind.",
    "intro": "We favour lower margins to make travel more accessible, without compromising on service quality.",
    "help": "Booking support",
    "faqTitle": "Peace of mind is part of the journey.",
    "faq": [
      [
        "A change of plans?",
        "Changes, cancellations and refunds depend on the terms of your booking. Check them before you book."
      ],
      [
        "A problem with your room?",
        "If your room does not match your reservation, contact our partner’s support team as soon as possible with your booking reference. They will help you look for a solution."
      ],
      [
        "Need a refund?",
        "Support can review your request under the applicable terms. Refund eligibility and timing depend on your offer and circumstances."
      ]
    ]
  },
  "tr": {
    "label": "Bosphoras ayrıcalıkları",
    "items": [
      [
        "Avantajlı fiyatlar",
        "Aynı seyahati eşdeğer hizmetlerle karşılaştırın."
      ],
      [
        "Esnek rezervasyonlar",
        "Rezervasyon koşullarına göre değişiklik ve iade."
      ],
      [
        "7/24 destek",
        "Seyahatinizden önce, seyahat sırasında ve sonrasında."
      ],
      [
        "Uluslararası ağ",
        "Dünyanın dört bir yanında oteller ve uçuşlar."
      ]
    ],
    "headline": "Daha az ödeyin. İçiniz rahat seyahat edin.",
    "intro": "Hizmet kalitesinden ödün vermeden seyahati daha erişilebilir kılmak için düşük kâr marjlarını tercih ediyoruz.",
    "help": "Rezervasyon desteği",
    "faqTitle": "Huzur, seyahatinizin bir parçası.",
    "faq": [
      [
        "Planlarınız değişti mi?",
        "Değişiklik, iptal ve iade olanakları rezervasyon koşullarına bağlıdır. Rezervasyon yapmadan önce kontrol edin."
      ],
      [
        "Odanızla ilgili sorun mu var?",
        "Odanız rezervasyonunuza uygun değilse rezervasyon numaranızla en kısa sürede iş ortağımızın destek ekibine ulaşın. Çözüm aramanıza yardımcı olurlar."
      ],
      [
        "İade talebiniz mi var?",
        "Destek ekibi talebinizi geçerli koşullara göre değerlendirebilir. İade hakkı ve süresi teklifinize ve duruma bağlıdır."
      ]
    ]
  },
  "de": {
    "label": "Ihre Bosphoras-Vorteile",
    "items": [
      [
        "Vorteilspreise",
        "Vergleichen Sie dieselbe Reise mit gleichwertigen Leistungen."
      ],
      [
        "Flexible Buchungen",
        "Änderungen und Erstattungen gemäß Buchungsbedingungen."
      ],
      [
        "24/7-Support",
        "Vor, während und nach Ihrer Reise."
      ],
      [
        "Internationales Netzwerk",
        "Hotels und Flüge weltweit."
      ]
    ],
    "headline": "Weniger zahlen. Entspannt reisen.",
    "intro": "Wir setzen auf geringere Margen, um Reisen zugänglicher zu machen, ohne bei der Servicequalität Abstriche zu machen.",
    "help": "Buchungshilfe",
    "faqTitle": "Ein gutes Gefühl gehört zur Reise.",
    "faq": [
      [
        "Änderung Ihrer Reisepläne?",
        "Umbuchung, Stornierung und Erstattung hängen von Ihren Buchungsbedingungen ab. Prüfen Sie diese vor der Buchung."
      ],
      [
        "Ein Problem mit Ihrem Zimmer?",
        "Entspricht Ihr Zimmer nicht der Buchung, wenden Sie sich möglichst sofort mit Ihrer Buchungsnummer an den Support unseres Partners. Er hilft Ihnen bei der Suche nach einer Lösung."
      ],
      [
        "Sie möchten eine Erstattung?",
        "Der Support kann Ihren Antrag nach den geltenden Bedingungen prüfen. Anspruch und Dauer der Erstattung hängen vom Angebot und der Situation ab."
      ]
    ]
  },
  "es": {
    "label": "Las ventajas de Bosphoras",
    "items": [
      [
        "Tarifas preferentes",
        "Compara el mismo viaje con servicios equivalentes."
      ],
      [
        "Reservas flexibles",
        "Cambios y reembolsos según las condiciones de tu reserva."
      ],
      [
        "Asistencia 24/7",
        "Antes, durante y después de tu viaje."
      ],
      [
        "Red internacional",
        "Hoteles y vuelos en todo el mundo."
      ]
    ],
    "headline": "Paga menos. Viaja con tranquilidad.",
    "intro": "Priorizamos márgenes reducidos para hacer los viajes más accesibles sin renunciar a la calidad del servicio.",
    "help": "Ayuda con la reserva",
    "faqTitle": "La tranquilidad forma parte del viaje.",
    "faq": [
      [
        "¿Un cambio de planes?",
        "Los cambios, cancelaciones y reembolsos dependen de las condiciones de tu reserva. Consúltalas antes de reservar."
      ],
      [
        "¿Un problema con tu habitación?",
        "Si tu habitación no corresponde a la reserva, contacta cuanto antes con la asistencia de nuestro socio y facilita tu referencia. Te ayudarán a buscar una solución."
      ],
      [
        "¿Necesitas un reembolso?",
        "El servicio de asistencia puede revisar tu solicitud según las condiciones aplicables. El derecho al reembolso y el plazo dependen de tu oferta y de la situación."
      ]
    ]
  },
  "it": {
    "label": "I vantaggi Bosphoras",
    "items": [
      [
        "Tariffe privilegiate",
        "Confronta lo stesso viaggio con servizi equivalenti."
      ],
      [
        "Prenotazioni flessibili",
        "Modifiche e rimborsi secondo le condizioni della prenotazione."
      ],
      [
        "Assistenza 24/7",
        "Prima, durante e dopo il viaggio."
      ],
      [
        "Rete internazionale",
        "Hotel e voli in tutto il mondo."
      ]
    ],
    "headline": "Spendi meno. Viaggia in tranquillità.",
    "intro": "Privilegiamo margini ridotti per rendere il viaggio più accessibile senza rinunciare alla qualità del servizio.",
    "help": "Assistenza prenotazioni",
    "faqTitle": "La tranquillità fa parte del viaggio.",
    "faq": [
      [
        "Un cambio di programma?",
        "Modifiche, cancellazioni e rimborsi dipendono dalle condizioni della prenotazione. Verificale prima di prenotare."
      ],
      [
        "Un problema con la camera?",
        "Se la camera non corrisponde alla prenotazione, contatta subito l’assistenza del nostro partner con il riferimento della prenotazione. Ti aiuterà a cercare una soluzione."
      ],
      [
        "Hai bisogno di un rimborso?",
        "L’assistenza può esaminare la richiesta secondo le condizioni applicabili. Il diritto al rimborso e i tempi dipendono dall’offerta e dalla situazione."
      ]
    ]
  },
  "pt": {
    "label": "As vantagens Bosphoras",
    "items": [
      [
        "Tarifas privilegiadas",
        "Compare a mesma viagem com serviços equivalentes."
      ],
      [
        "Reservas flexíveis",
        "Alterações e reembolsos conforme as condições da reserva."
      ],
      [
        "Assistência 24/7",
        "Antes, durante e depois da viagem."
      ],
      [
        "Rede internacional",
        "Hotéis e voos em todo o mundo."
      ]
    ],
    "headline": "Pague menos. Viaje com tranquilidade.",
    "intro": "Priorizamos margens reduzidas para tornar as viagens mais acessíveis sem abrir mão da qualidade do serviço.",
    "help": "Assistência de reserva",
    "faqTitle": "A tranquilidade faz parte da viagem.",
    "faq": [
      [
        "Mudança de planos?",
        "Alterações, cancelamentos e reembolsos dependem das condições da reserva. Confira antes de reservar."
      ],
      [
        "Um problema com seu quarto?",
        "Se o quarto não corresponder à reserva, entre em contato com a assistência do nosso parceiro o quanto antes, informando a referência da reserva. A equipe ajudará a buscar uma solução."
      ],
      [
        "Precisa de um reembolso?",
        "A assistência pode avaliar seu pedido conforme as condições aplicáveis. O direito ao reembolso e o prazo dependem da oferta e da situação."
      ]
    ]
  },
  "ru": {
    "label": "Преимущества Bosphoras",
    "items": [
      [
        "Выгодные тарифы",
        "Сравнивайте одну и ту же поездку с равноценными услугами."
      ],
      [
        "Гибкое бронирование",
        "Изменения и возвраты по условиям бронирования."
      ],
      [
        "Поддержка 24/7",
        "До, во время и после поездки."
      ],
      [
        "Международная сеть",
        "Отели и авиабилеты по всему миру."
      ]
    ],
    "headline": "Платите меньше. Путешествуйте спокойно.",
    "intro": "Мы выбираем меньшую маржу, чтобы сделать путешествия доступнее, не снижая качества обслуживания.",
    "help": "Поддержка бронирования",
    "faqTitle": "Спокойствие — часть путешествия.",
    "faq": [
      [
        "Планы изменились?",
        "Изменения, отмена и возврат средств зависят от условий бронирования. Проверьте их перед оформлением."
      ],
      [
        "Проблема с номером?",
        "Если номер не соответствует бронированию, как можно скорее обратитесь в службу поддержки нашего партнёра и сообщите номер бронирования. Вам помогут найти решение."
      ],
      [
        "Нужен возврат средств?",
        "Поддержка может рассмотреть запрос согласно применимым условиям. Возможность и срок возврата зависят от тарифа и ситуации."
      ]
    ]
  },
  "ar": {
    "label": "مزايا Bosphoras",
    "items": [
      [
        "أسعار تفضيلية",
        "قارن الرحلة نفسها مع خدمات مماثلة."
      ],
      [
        "حجوزات مرنة",
        "التعديل واسترداد المبالغ وفق شروط حجزك."
      ],
      [
        "دعم على مدار الساعة",
        "قبل رحلتك وأثناءها وبعدها."
      ],
      [
        "شبكة دولية",
        "فنادق ورحلات جوية حول العالم."
      ]
    ],
    "headline": "ادفع أقل. وسافر براحة بال.",
    "intro": "نختار هوامش ربح أقل لجعل السفر في متناول الجميع دون التنازل عن جودة الخدمة.",
    "help": "دعم الحجز",
    "faqTitle": "راحة البال جزء من رحلتك.",
    "faq": [
      [
        "تغيّرت خططك؟",
        "تعتمد إمكانية التعديل والإلغاء والاسترداد على شروط حجزك. راجعها قبل الحجز."
      ],
      [
        "مشكلة في غرفتك؟",
        "إذا لم تطابق غرفتك الحجز، تواصل في أسرع وقت مع فريق دعم شريكنا وأرسل رقم الحجز. سيساعدك في البحث عن حل."
      ],
      [
        "تريد استرداد المبلغ؟",
        "يمكن لفريق الدعم مراجعة طلبك وفق الشروط المعمول بها. تعتمد أهلية الاسترداد ومدته على العرض والظروف."
      ]
    ]
  },
  "zh": {
    "label": "Bosphoras 优势",
    "items": [
      [
        "专享优惠价",
        "比较同一行程及相同服务内容。"
      ],
      [
        "灵活预订",
        "根据预订条款办理更改及退款。"
      ],
      [
        "全天候 24/7 支持",
        "出行前、旅途中及出行后。"
      ],
      [
        "全球服务网络",
        "全球酒店与航班。"
      ]
    ],
    "headline": "花得更少，旅行更安心。",
    "intro": "我们选择更低的利润率，让旅行更实惠，同时不降低服务质量。",
    "help": "预订支持",
    "faqTitle": "安心是旅行的一部分。",
    "faq": [
      [
        "行程有变？",
        "更改、取消及退款取决于您的预订条款，请在预订前查看。"
      ],
      [
        "客房有问题？",
        "若客房与预订不符，请尽快联系合作伙伴的客服团队并提供预订编号。他们将协助您寻找解决方案。"
      ],
      [
        "需要退款？",
        "客服团队可按照适用条款审核退款申请。是否符合退款条件及处理时间取决于您的预订和具体情况。"
      ]
    ]
  }
};
const icons=[ShieldCheck,MailCheck,Headphones,Globe2];
const supportHref='#'+reservationSupportId;
export function TravelTrust({locale}:{locale:TravelLocale}){
 const t=trustCopy[locale];
 return <section id="travel-trust-benefits" aria-label={t.label} className="mt-5 scroll-mt-24 rounded-2xl border border-[#eadfe5] bg-white px-3 py-4 sm:px-5 md:mt-7 md:py-5" dir={locale==='ar'?'rtl':'ltr'}>
  <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4 md:gap-x-5">
   {[0,1,2,3].map(i=>[whyTravelCopy[locale][3+i*2],whyTravelCopy[locale][4+i*2]]).map(([title,description],i)=>{const Icon=icons[i];const content=<><Icon size={25} strokeWidth={1.65} className="mb-2 shrink-0 text-[#BF0D51]" aria-hidden="true"/><span className="block text-sm font-bold leading-snug text-[#203b4d] sm:text-[15px]">{title}</span><span className="mt-1 block text-xs leading-5 text-[#576b77] sm:text-[13px]">{description}</span></>;
    return <li key={i} className="min-w-0 px-1 text-center">{i===2?<><a href={supportHref} className="flex min-h-11 flex-col items-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BF0D51] hover:text-[#BF0D51]">{content}</a><TravelMarketPhone/></>:<div className="flex flex-col items-center">{content}</div>}</li>;
   })}
  </ul>
  <div className="mt-3 text-center"><Link href={travelHref(locale,'why-bosphoras')} className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-[#9E0B43] hover:underline">{whyTravelCopy[locale][0]}<ArrowRight size={14} aria-hidden="true" className={locale==='ar'?'rotate-180':''}/></Link></div>
 </section>;
}
export function TravelTrustPromise({locale}:{locale:TravelLocale}){
 const t=trustCopy[locale];
 return <section className="border-b border-[#eee5e9] bg-white" aria-labelledby="travel-trust-promise">
  <div className="container-editorial py-7 text-center md:py-9">
   <h2 id="travel-trust-promise" className="scroll-mt-24 text-xl font-bold tracking-tight text-[#203b4d] md:text-2xl">{t.headline}</h2>
   <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-[#576b77]">{t.intro}</p>
  </div>
 </section>;
}
export function TravelTrustHelp({locale}:{locale:TravelLocale}){
 const t=trustCopy[locale];
 return <section aria-labelledby="travel-trust-help" className="container-editorial py-9 md:py-12">
  <div className="rounded-2xl border border-[#eadfe5] bg-[#FAF8F9] p-5 md:p-8">
   <div className="flex flex-wrap items-center justify-between gap-4">
    <h2 id="travel-trust-help" className="text-xl font-bold tracking-tight text-[#203b4d] md:text-2xl">{t.faqTitle}</h2>
    <a href={supportHref} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#9E0B43] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BF0D51]"><Headphones size={18} aria-hidden="true"/>{t.help}<ArrowRight size={15} aria-hidden="true" className={locale==='ar'?'rotate-180':''}/></a>
   </div>
   <div className="mt-4 divide-y divide-[#eadfe5] rounded-xl border border-[#eadfe5] bg-white px-4 md:px-5">
    {t.faq.map(([question,answer])=><details key={question} className="group py-3">
     <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-[#203b4d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BF0D51]">{question}<ChevronDown size={18} className="shrink-0 text-[#BF0D51] transition-transform group-open:rotate-180" aria-hidden="true"/></summary>
     <p className="pb-3 text-sm leading-6 text-[#576b77]">{answer}</p>
    </details>)}
   </div>
  </div>
 </section>;
}

export function BosAlgoHomeSection({locale}:{locale:TravelLocale}){
 const c=bosAlgoHomeCopy[locale];
 const modules=[{name:'Detect',Icon:Radar,description:c[3]},{name:'Compare',Icon:Scale,description:c[4]},{name:'Surface',Icon:Layers3,description:c[5]},{name:'Lock',Icon:LockKeyhole,description:c[6]}];
 return <section aria-labelledby="bosalgo-home-title" className="border-b border-[#eee5e9] bg-white" dir={locale==='ar'?'rtl':'ltr'}>
  <div className="container-editorial py-10 md:py-14">
   <div className="mx-auto max-w-3xl text-center">
    <p className="text-xs font-semibold tracking-[0.16em] text-[#BF0D51]">BOSALGO™ / TECHNOLOGY</p>
    <h2 id="bosalgo-home-title" className="mt-3 text-2xl font-bold tracking-tight text-[#203b4d] md:text-4xl">{c[0]}</h2>
    <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#576b77] md:text-base">{c[1]}</p>
   </div>
   <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
    {modules.map(({name,Icon,description})=><article key={name} className="min-w-0 rounded-2xl border border-[#eadfe5] bg-[#FAF8F9] p-4 md:p-6">
     <Icon size={27} strokeWidth={1.65} className="text-[#BF0D51]" aria-hidden="true"/>
     <h3 className="mt-3 text-base font-bold text-[#203b4d] md:text-lg">BosAlgo {name}™</h3>
     <p className="mt-2 text-xs leading-5 text-[#576b77] md:text-sm">{description}</p>
    </article>)}
   </div>
   <div className="mt-7 text-center"><Link href={travelHref(locale,'bosalgo')} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#BF0D51] px-5 py-3 text-sm font-semibold text-[#9E0B43] transition-colors hover:bg-[#FFF2F6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#BF0D51]">{c[2]}<ArrowRight size={16} aria-hidden="true" className={locale==='ar'?'rotate-180':''}/></Link></div>
  </div>
 </section>;
}
