import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Radar, Zap, LockKeyhole } from 'lucide-react';
import { travelHref, travelLanguageInfo, travelText, type TravelLocale } from '@/lib/travel/i18n';
import { BosphorasTravelGuideHeader, BosphorasTravelFooter } from './BosphorasTravelChrome';
import { bookingCollectionPath } from '@/lib/travel/collectionPresentation';

type Copy = [string,string,string,string,string,string,string,string,string,string,string,string,string,string,string];
const copy: Record<TravelLocale, Copy> = {
fr:['Notre technologie','Le bon prix. Au bon moment.','Voyagez plus intelligemment. Payez moins.','Les tarifs évoluent avec la demande et les disponibilités. SmartRate™ est notre projet de technologie pour mieux identifier les opportunités de réservation.','Simulation du concept · données fictives','Détecter','Analyser les offres disponibles et leurs conditions.','Intercepter','Repérer un tarif intéressant au moment où il apparaît.','Sécuriser','Vérifier à nouveau le prix et, si le fournisseur le permet, le maintenir avant confirmation.','Notre vision technologique','Aujourd’hui, nos tarifs proviennent de partenaires de réservation et notre modèle privilégie des marges réduites. Les fonctions avancées SmartRate™ sont en développement. Le prix final dépend de la disponibilité et de la confirmation du fournisseur.','Rechercher un hôtel','Les prix peuvent changer avant la confirmation.'],
en:['Our technology','The right price. At the right moment.','Travel smarter. Pay less.','Travel prices move with demand and availability. SmartRate™ is our technology project to identify valuable booking opportunities more intelligently.','Concept simulation · illustrative data','Detect','Analyse available offers and their conditions.','Capture','Identify an attractive rate when it appears.','Lock','Recheck the price and, where supported by the supplier, hold it before confirmation.','Our technology vision','Today, our rates come from booking partners and our model prioritises reduced margins. Advanced SmartRate™ features are in development. Final prices depend on availability and supplier confirmation.','Search hotels','Prices may change before confirmation.'],
ru:['Наша технология','Правильная цена. В нужный момент.','Путешествуйте умнее. Платите меньше.','Цены меняются в зависимости от спроса и наличия. SmartRate™ — наш технологический проект для более эффективного поиска выгодных предложений.','Демонстрация концепции · условные данные','Обнаружить','Анализировать доступные предложения и их условия.','Перехватить','Находить выгодный тариф в момент его появления.','Зафиксировать','Повторно проверять цену и, если поставщик позволяет, удерживать её до подтверждения.','Наше технологическое видение','Сегодня тарифы поступают от партнёров по бронированию, а наша модель предусматривает сниженные наценки. Расширенные функции SmartRate™ находятся в разработке. Итоговая цена зависит от наличия и подтверждения поставщика.','Найти отель','Цены могут измениться до подтверждения.'],
ar:['تقنيتنا','السعر المناسب. في الوقت المناسب.','سافر بذكاء. ادفع أقل.','تتغير أسعار السفر حسب الطلب والتوافر. SmartRate™ هو مشروعنا التقني لتحديد فرص الحجز الأفضل بذكاء أكبر.','محاكاة للمفهوم · بيانات توضيحية','اكتشف','تحليل العروض المتاحة وشروطها.','اقتنص','تحديد السعر الجذاب عند ظهوره.','ثبّت','إعادة التحقق من السعر وتثبيته قبل التأكيد إذا أتاح المورد ذلك.','رؤيتنا التقنية','تأتي أسعارنا اليوم من شركاء الحجز ونركز على هوامش ربح منخفضة. ميزات SmartRate™ المتقدمة قيد التطوير. يعتمد السعر النهائي على التوافر وتأكيد المورد.','ابحث عن فندق','قد تتغير الأسعار قبل التأكيد.'],
de:['Unsere Technologie','Der richtige Preis. Im richtigen Moment.','Clever reisen. Weniger zahlen.','Reisepreise ändern sich mit Nachfrage und Verfügbarkeit. SmartRate™ ist unser Technologieprojekt, um attraktive Buchungsmöglichkeiten intelligenter zu erkennen.','Konzeptsimulation · Beispieldaten','Erkennen','Verfügbare Angebote und ihre Bedingungen analysieren.','Erfassen','Einen attraktiven Tarif bei seinem Erscheinen erkennen.','Sichern','Den Preis erneut prüfen und, wenn der Anbieter es ermöglicht, bis zur Bestätigung halten.','Unsere technologische Vision','Unsere Tarife stammen heute von Buchungspartnern, und unser Modell setzt auf geringe Margen. Erweiterte SmartRate™-Funktionen sind in Entwicklung. Der Endpreis hängt von Verfügbarkeit und Anbieterbestätigung ab.','Hotels suchen','Preise können sich vor der Bestätigung ändern.'],
tr:['Teknolojimiz','Doğru fiyat. Doğru zamanda.','Daha akıllı seyahat edin. Daha az ödeyin.','Seyahat fiyatları talebe ve müsaitliğe göre değişir. SmartRate™ daha avantajlı rezervasyon fırsatlarını akıllıca belirlemeyi amaçlayan teknoloji projemizdir.','Konsept simülasyonu · örnek veriler','Tespit et','Mevcut teklifleri ve koşullarını analiz et.','Yakala','Avantajlı fiyatı ortaya çıktığı anda belirle.','Sabitle','Fiyatı tekrar doğrula ve sağlayıcı izin veriyorsa onay öncesinde sabitle.','Teknoloji vizyonumuz','Bugün fiyatlarımız rezervasyon ortaklarından gelir ve düşük kâr marjlarına öncelik veririz. Gelişmiş SmartRate™ özellikleri geliştirme aşamasındadır. Nihai fiyat müsaitliğe ve sağlayıcı onayına bağlıdır.','Otel ara','Fiyatlar onay öncesinde değişebilir.'],
es:['Nuestra tecnología','El precio correcto. En el momento adecuado.','Viaja de forma inteligente. Paga menos.','Los precios varían con la demanda y la disponibilidad. SmartRate™ es nuestro proyecto tecnológico para identificar oportunidades de reserva de forma más inteligente.','Simulación del concepto · datos ilustrativos','Detectar','Analizar las ofertas disponibles y sus condiciones.','Capturar','Identificar una tarifa atractiva cuando aparece.','Asegurar','Verificar nuevamente el precio y mantenerlo antes de la confirmación si el proveedor lo permite.','Nuestra visión tecnológica','Hoy nuestras tarifas proceden de socios de reservas y nuestro modelo prioriza márgenes reducidos. Las funciones avanzadas de SmartRate™ están en desarrollo. El precio final depende de la disponibilidad y confirmación del proveedor.','Buscar hoteles','Los precios pueden cambiar antes de la confirmación.'],
zh:['我们的技术','合适的价格，恰当的时机。','更聪明地旅行，支付更少。','旅行价格随需求和库存变化。SmartRate™ 是我们正在开发的技术项目，旨在更智能地发现优质预订机会。','概念演示 · 示例数据','发现','分析可用报价及其条件。','捕捉','在优惠价格出现时识别它。','锁定','重新核实价格，并在供应商支持的情况下于确认前暂时保留价格。','我们的技术愿景','目前我们的价格来自预订合作伙伴，并采用低利润率模式。SmartRate™ 高级功能正在开发中。最终价格取决于库存和供应商确认。','搜索酒店','价格在确认前可能发生变化。'],
pt:['Nossa tecnologia','O preço certo. No momento certo.','Viaje com inteligência. Pague menos.','Os preços variam conforme a demanda e a disponibilidade. SmartRate™ é nosso projeto tecnológico para identificar oportunidades de reserva de forma mais inteligente.','Simulação do conceito · dados ilustrativos','Detectar','Analisar ofertas disponíveis e suas condições.','Capturar','Identificar uma tarifa atraente quando surge.','Garantir','Verificar novamente o preço e mantê-lo antes da confirmação, se o fornecedor permitir.','Nossa visão tecnológica','Hoje nossas tarifas vêm de parceiros de reservas e priorizamos margens reduzidas. Recursos avançados do SmartRate™ estão em desenvolvimento. O preço final depende da disponibilidade e da confirmação do fornecedor.','Buscar hotéis','Os preços podem mudar antes da confirmação.'],
it:['La nostra tecnologia','Il prezzo giusto. Al momento giusto.','Viaggia in modo intelligente. Paga meno.','I prezzi variano con la domanda e la disponibilità. SmartRate™ è il nostro progetto tecnologico per individuare opportunità di prenotazione in modo più intelligente.','Simulazione del concetto · dati illustrativi','Rilevare','Analizzare le offerte disponibili e le relative condizioni.','Catturare','Individuare una tariffa interessante quando appare.','Bloccare','Verificare nuovamente il prezzo e mantenerlo prima della conferma, se il fornitore lo consente.','La nostra visione tecnologica','Oggi le tariffe provengono dai partner di prenotazione e privilegiamo margini ridotti. Le funzionalità avanzate SmartRate™ sono in sviluppo. Il prezzo finale dipende dalla disponibilità e dalla conferma del fornitore.','Cerca hotel','I prezzi possono cambiare prima della conferma.']
};
export const smartRateLabel = (locale: TravelLocale) => copy[locale][0];
export function smartRateMetadata(locale:TravelLocale): Metadata {
 const t=copy[locale], origin='https://www.bosphoras.com';
 const canonical=origin+travelHref(locale,'smartrate');
 const title='Bosphoras SmartRate™ | '+t[0];
 return {title,description:t[3],alternates:{canonical,languages:Object.fromEntries(travelLanguageInfo.map(l=>[l.hreflang,origin+travelHref(l.code,'smartrate')]))},openGraph:{title,description:t[3],url:canonical,type:'website'},robots:{index:true,follow:true}};
}
export function SmartRatePage({locale}:{locale:TravelLocale}){
 const t=copy[locale], icons=[Radar,Zap,LockKeyhole];
 return <div lang={travelText(locale).hreflang} dir={locale==='ar'?'rtl':'ltr'} className="min-h-screen bg-white text-[#203b4d]">
 <BosphorasTravelGuideHeader locale={locale} slug="smartrate" allowedLanguages={travelLanguageInfo.map(l=>l.code)}/>
 <main>
  <section className="overflow-hidden bg-[#111c29] text-white">
   <div className="container-editorial grid items-center gap-10 py-16 md:py-24 lg:grid-cols-2">
    <div>
     <p className="mb-4 text-sm font-semibold tracking-widest text-[#ff91ba]">BOSPHORAS / SMART RATE</p>
     <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Bosphoras SmartRate™</h1>
     <p className="mt-3 text-sm tracking-wide text-white/65">Intelligent Travel Pricing Technology</p>
     <h2 className="mt-8 text-2xl font-semibold sm:text-4xl">{t[1]}</h2>
     <p className="mt-4 max-w-xl text-base leading-7 text-white/80">{t[3]}</p>
     <Link href={bookingCollectionPath(locale)+'?service=hotels'} className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#BF0D51] px-6 font-semibold text-white hover:bg-[#a30942]">{t[13]}<ArrowRight size={18}/></Link>
    </div>
    <figure className="rounded-3xl border border-white/15 bg-white/5 p-5 sm:p-8" dir="ltr">
     <div className="flex items-center justify-between"><span className="text-xs font-semibold tracking-widest text-white/70">SMART RATE / CONCEPT</span><span className="rounded-full border border-[#ff91ba]/50 px-3 py-1 text-xs text-[#ff91ba]">DEMO</span></div>
     <svg viewBox="0 0 440 250" className="mt-6 w-full" role="img" aria-label={t[4]}>
      {[40,90,140,190].map(y=><line key={y} x1="15" x2="425" y1={y} y2={y} stroke="white" opacity=".13"/>)}
      <path d="M15 70 L48 52 L83 100 L118 44 L153 79 L188 63 L223 174 L258 205 L293 108 L328 130 L363 52 L398 91 L425 69" fill="none" stroke="#a0acbd" strokeWidth="2.5" strokeLinejoin="round"/>
      <rect x="236" y="20" width="44" height="210" rx="8" fill="#ff91ba" opacity=".12"/>
      <line x1="258" x2="258" y1="20" y2="230" stroke="#ff91ba" strokeDasharray="4 5"/>
      <circle cx="258" cy="205" r="16" fill="#ff91ba" opacity=".25" className="motion-safe:animate-ping" style={{transformOrigin:'258px 205px'}}/>
      <circle cx="258" cy="205" r="6" fill="#ff91ba"/>
      <rect x="270" y="164" width="145" height="28" rx="7" fill="#BF0D51"/>
      <text x="342" y="182" fill="white" fontSize="11" textAnchor="middle">SmartRate Capture</text>
     </svg>
     <figcaption className="mt-3 text-center text-xs text-white/75" dir={locale==='ar'?'rtl':'ltr'}>{t[4]}</figcaption>
    </figure>
   </div>
  </section>
  <section className="container-editorial py-14 md:py-20">
   <p className="text-center text-sm font-semibold tracking-wider text-[#BF0D51]">DETECT / CAPTURE / LOCK</p>
   <h2 className="mt-3 text-center text-3xl font-bold">{t[11]}</h2>
   <div className="mt-8 grid gap-4 md:grid-cols-3">
    {icons.map((Icon,i)=><article key={i} className="rounded-2xl border border-[#eadfe5] p-6"><Icon className="mb-5 text-[#BF0D51]" size={32} strokeWidth={1.6}/><p className="text-xs font-semibold tracking-wider text-[#BF0D51]">0{i+1} / {['DETECT','CAPTURE','LOCK'][i]}</p><h3 className="mt-2 text-xl font-bold">{t[5+i*2]}</h3><p className="mt-2 leading-7 text-[#576b77]">{t[6+i*2]}</p></article>)}
   </div>
   <p className="mx-auto mt-8 max-w-3xl text-center leading-7 text-[#576b77]">{t[12]}</p>
  </section>
  <section className="border-y border-[#eadfe5] bg-[#fff5f8]">
   <div className="container-editorial py-12 text-center">
    <p className="text-3xl font-bold tracking-tight md:text-4xl">Travel smarter. Pay less.</p>
    {locale!=='en'&&<p className="mt-2 text-lg">{t[2]}</p>}
    <Link href={bookingCollectionPath(locale)+'?service=hotels'} className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#BF0D51] px-6 font-semibold text-white">{t[13]}<ArrowRight size={18}/></Link>
    <p className="mt-3 text-xs text-[#576b77]">{t[14]}</p>
   </div>
  </section>
 </main>
 <BosphorasTravelFooter locale={locale}/>
 </div>;
}
