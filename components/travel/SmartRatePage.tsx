import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Radar, Zap, LockKeyhole, ShieldCheck, Globe2, Clock3 } from 'lucide-react';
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
const extra: Record<TravelLocale,string[]> = {
  "fr": [
    "Les prix ne dorment jamais.",
    "Hébergements dans le réseau partenaire",
    "Pays couverts par le réseau partenaire",
    "Objectif de surveillance continue",
    "Sécuriser",
    "Finaliser la réservation dans la fenêtre de validité accordée par le fournisseur.",
    "Une nouvelle approche du prix",
    "Notre ambition : surveiller les variations, rapprocher les offres comparables et identifier les opportunités au moment opportun. Les dates, la chambre, les taxes et les conditions de réservation comptent autant que le prix.",
    "Questions fréquentes",
    "Le prix est-il bloqué dès la recherche ?",
    "Non. Le réseau partenaire dispose d’une étape de pré-réservation qui peut maintenir temporairement un tarif validé. La recherche seule ne garantit pas le prix.",
    "Combien de temps le prix reste-t-il valable ?",
    "La durée dépend du fournisseur et de l’offre. Aucune durée universelle n’est garantie. Si le tarif change, il doit être vérifié à nouveau.",
    "SmartRate surveille-t-il déjà tout le réseau ?",
    "Non. La surveillance continue et la sélection algorithmique font partie du projet SmartRate en développement. La réservation actuelle repose sur notre réseau partenaire.",
    "Source des chiffres du réseau"
  ],
  "en": [
    "Prices never sleep.",
    "Properties in the partner network",
    "Countries covered by the partner network",
    "Continuous monitoring goal",
    "Secure",
    "Complete the booking within the validity window provided by the supplier.",
    "A new approach to pricing",
    "Our ambition is to monitor changes, match equivalent offers and identify opportunities at the right moment. Dates, room type, taxes and booking terms matter as much as the price.",
    "Frequently asked questions",
    "Is the price locked as soon as I search?",
    "No. The partner network supports a prebooking step that can temporarily hold a validated rate. Searching alone does not guarantee the price.",
    "How long is the price valid?",
    "The duration depends on the supplier and offer. There is no universal guaranteed duration. If a rate changes, it must be checked again.",
    "Does SmartRate already monitor the entire network?",
    "No. Continuous monitoring and algorithmic selection are part of the SmartRate project in development. Current booking relies on our partner network.",
    "Network figures source"
  ],
  "tr": [
    "Fiyatlar hiç uyumaz.",
    "İş ortağı ağındaki konaklama tesisi",
    "İş ortağı ağının kapsadığı ülke",
    "Kesintisiz izleme hedefi",
    "Güvenceye al",
    "Sağlayıcının belirlediği geçerlilik süresi içinde rezervasyonu tamamla.",
    "Fiyatlandırmaya yeni bir yaklaşım",
    "Hedefimiz fiyat değişimlerini izlemek, eşdeğer teklifleri karşılaştırmak ve fırsatları doğru anda belirlemek. Tarihler, oda türü, vergiler ve rezervasyon koşulları fiyat kadar önemlidir.",
    "Sık sorulan sorular",
    "Arama yapınca fiyat sabitlenir mi?",
    "Hayır. İş ortağı ağı, doğrulanmış fiyatı geçici olarak tutabilen ön rezervasyon adımını destekler. Arama tek başına fiyatı garanti etmez.",
    "Fiyat ne kadar süre geçerli?",
    "Süre sağlayıcıya ve teklife bağlıdır. Her teklif için garanti edilen ortak bir süre yoktur. Fiyat değişirse tekrar doğrulanmalıdır.",
    "SmartRate tüm ağı şimdiden izliyor mu?",
    "Hayır. Kesintisiz izleme ve algoritmik seçim geliştirilmekte olan SmartRate projesinin parçasıdır. Mevcut rezervasyonlar iş ortağı ağımıza dayanır.",
    "Ağ verilerinin kaynağı"
  ],
  "de": [
    "Preise schlafen nie.",
    "Unterkünfte im Partnernetzwerk",
    "Länder im Partnernetzwerk",
    "Ziel: kontinuierliche Überwachung",
    "Bestätigen",
    "Die Buchung innerhalb der Gültigkeitsfrist des Anbieters abschließen.",
    "Ein neuer Ansatz für Reisepreise",
    "Unser Ziel ist es, Preisänderungen zu beobachten, vergleichbare Angebote abzugleichen und Chancen rechtzeitig zu erkennen. Reisedaten, Zimmer, Steuern und Buchungsbedingungen sind ebenso wichtig wie der Preis.",
    "Häufige Fragen",
    "Wird der Preis bereits bei der Suche fixiert?",
    "Nein. Das Partnernetzwerk unterstützt eine Vorbuchung, die einen geprüften Tarif vorübergehend halten kann. Die Suche allein garantiert keinen Preis.",
    "Wie lange gilt der Preis?",
    "Die Dauer hängt vom Anbieter und Angebot ab. Es gibt keine allgemeine Garantie. Bei Preisänderungen muss erneut geprüft werden.",
    "Überwacht SmartRate bereits das gesamte Netzwerk?",
    "Nein. Kontinuierliche Überwachung und algorithmische Auswahl sind Teil des SmartRate-Projekts in Entwicklung. Buchungen erfolgen derzeit über unser Partnernetzwerk.",
    "Quelle der Netzwerkzahlen"
  ],
  "es": [
    "Los precios nunca duermen.",
    "Alojamientos en la red de socios",
    "Países cubiertos por la red de socios",
    "Objetivo de seguimiento continuo",
    "Confirmar",
    "Completar la reserva dentro del plazo de validez del proveedor.",
    "Una nueva forma de entender el precio",
    "Aspiramos a seguir los cambios, comparar ofertas equivalentes e identificar oportunidades en el momento adecuado. Las fechas, la habitación, los impuestos y las condiciones importan tanto como el precio.",
    "Preguntas frecuentes",
    "¿Se bloquea el precio al buscar?",
    "No. La red de socios admite una pre-reserva que puede mantener temporalmente una tarifa validada. Buscar no garantiza el precio.",
    "¿Cuánto tiempo es válido el precio?",
    "Depende del proveedor y la oferta. No existe una duración universal garantizada. Si cambia, debe verificarse de nuevo.",
    "¿SmartRate ya supervisa toda la red?",
    "No. El seguimiento continuo y la selección algorítmica forman parte del proyecto SmartRate en desarrollo. Las reservas actuales se realizan mediante nuestra red de socios.",
    "Fuente de las cifras de la red"
  ],
  "it": [
    "I prezzi non dormono mai.",
    "Strutture nella rete dei partner",
    "Paesi coperti dalla rete dei partner",
    "Obiettivo di monitoraggio continuo",
    "Confermare",
    "Completare la prenotazione entro il periodo di validità del fornitore.",
    "Un nuovo approccio al prezzo",
    "Puntiamo a monitorare le variazioni, confrontare offerte equivalenti e individuare opportunità al momento giusto. Date, camera, imposte e condizioni contano quanto il prezzo.",
    "Domande frequenti",
    "Il prezzo viene bloccato durante la ricerca?",
    "No. La rete dei partner supporta una pre-prenotazione che può mantenere temporaneamente una tariffa verificata. La ricerca non garantisce il prezzo.",
    "Quanto dura la validità del prezzo?",
    "Dipende dal fornitore e dall’offerta. Non esiste una durata universale garantita. Se la tariffa cambia, va verificata nuovamente.",
    "SmartRate monitora già tutta la rete?",
    "No. Il monitoraggio continuo e la selezione algoritmica fanno parte del progetto SmartRate in sviluppo. Le prenotazioni attuali si basano sulla rete dei partner.",
    "Fonte dei dati della rete"
  ],
  "pt": [
    "Os preços nunca dormem.",
    "Propriedades na rede de parceiros",
    "Países cobertos pela rede de parceiros",
    "Meta de monitoramento contínuo",
    "Confirmar",
    "Concluir a reserva dentro do prazo de validade do fornecedor.",
    "Uma nova abordagem de preços",
    "Nossa ambição é acompanhar mudanças, comparar ofertas equivalentes e identificar oportunidades no momento certo. Datas, quarto, impostos e condições importam tanto quanto o preço.",
    "Perguntas frequentes",
    "O preço é bloqueado ao pesquisar?",
    "Não. A rede de parceiros oferece uma pré-reserva que pode manter temporariamente uma tarifa validada. A busca não garante o preço.",
    "Por quanto tempo o preço é válido?",
    "Depende do fornecedor e da oferta. Não há duração universal garantida. Se a tarifa mudar, deve ser verificada novamente.",
    "O SmartRate já monitora toda a rede?",
    "Não. O monitoramento contínuo e a seleção algorítmica fazem parte do projeto SmartRate em desenvolvimento. As reservas atuais dependem da rede de parceiros.",
    "Fonte dos dados da rede"
  ],
  "ru": [
    "Цены никогда не спят.",
    "Объекты размещения в партнёрской сети",
    "Страны, охваченные партнёрской сетью",
    "Цель: непрерывный мониторинг",
    "Подтвердить",
    "Завершить бронирование в пределах срока действия предложения поставщика.",
    "Новый подход к ценам",
    "Мы стремимся отслеживать изменения, сопоставлять равноценные предложения и находить возможности в нужный момент. Даты, номер, налоги и условия бронирования не менее важны, чем цена.",
    "Частые вопросы",
    "Фиксируется ли цена при поиске?",
    "Нет. Партнёрская сеть поддерживает предварительное бронирование, которое может временно удерживать проверенный тариф. Сам поиск не гарантирует цену.",
    "Как долго действует цена?",
    "Срок зависит от поставщика и предложения. Единого гарантированного срока нет. При изменении тарифа нужна повторная проверка.",
    "SmartRate уже отслеживает всю сеть?",
    "Нет. Непрерывный мониторинг и алгоритмический отбор входят в разрабатываемый проект SmartRate. Текущие бронирования выполняются через партнёрскую сеть.",
    "Источник данных о сети"
  ],
  "ar": [
    "الأسعار لا تنام.",
    "أماكن إقامة ضمن شبكة الشركاء",
    "دول تغطيها شبكة الشركاء",
    "هدف المراقبة المستمرة",
    "أكّد",
    "إتمام الحجز خلال فترة الصلاحية التي يحددها المورد.",
    "نهج جديد للتسعير",
    "نطمح إلى متابعة التغيرات ومقارنة العروض المتكافئة وتحديد الفرص في الوقت المناسب. التواريخ ونوع الغرفة والضرائب وشروط الحجز مهمة بقدر السعر.",
    "الأسئلة الشائعة",
    "هل يثبت السعر بمجرد البحث؟",
    "لا. تدعم شبكة الشركاء خطوة حجز مسبق قد تثبت السعر المتحقق منه مؤقتاً. البحث وحده لا يضمن السعر.",
    "ما مدة صلاحية السعر؟",
    "تعتمد على المورد والعرض. لا توجد مدة موحدة مضمونة. عند تغير السعر يجب التحقق منه مجدداً.",
    "هل يراقب SmartRate الشبكة كلها الآن؟",
    "لا. المراقبة المستمرة والاختيار الخوارزمي جزء من مشروع SmartRate قيد التطوير. تعتمد الحجوزات الحالية على شبكة شركائنا.",
    "مصدر أرقام الشبكة"
  ],
  "zh": [
    "价格从不停歇。",
    "合作伙伴网络中的住宿",
    "合作伙伴网络覆盖的国家",
    "持续监测目标",
    "确认",
    "在供应商规定的有效期内完成预订。",
    "全新的价格理念",
    "我们的目标是跟踪价格变化、比较同等条件的报价，并及时发现优惠机会。日期、房型、税费和预订条件与价格同样重要。",
    "常见问题",
    "搜索时就会锁定价格吗？",
    "不会。合作伙伴网络支持预订前验证，可暂时保留已核实的价格。搜索本身不保证价格。",
    "价格有效期有多久？",
    "取决于供应商和报价。没有统一的保证时长。价格变化后需重新验证。",
    "SmartRate 已在监测整个网络吗？",
    "尚未。持续监测及算法筛选属于正在开发的 SmartRate 项目。目前的预订依托合作伙伴网络。",
    "网络数据来源"
  ]
};
export const smartRateLabel = (locale: TravelLocale) => copy[locale][0];
export function smartRateMetadata(locale:TravelLocale): Metadata {
 const t=copy[locale], origin='https://www.bosphoras.com';
 const canonical=origin+travelHref(locale,'smartrate');
 const title='Bosphoras SmartRate™ | '+t[0];
 return {title,description:t[3],alternates:{canonical,languages:Object.fromEntries(travelLanguageInfo.map(l=>[l.hreflang,origin+travelHref(l.code,'smartrate')]))},openGraph:{title,description:t[3],url:canonical,type:'website'},robots:{index:true,follow:true}};
}
export function SmartRatePage({locale}:{locale:TravelLocale}){
 const t=copy[locale], e=extra[locale], icons=[Radar,Zap,LockKeyhole,ShieldCheck];
 const faq=[[e[9],e[10]],[e[11],e[12]],[e[13],e[14]]];
 return <div lang={travelText(locale).hreflang} dir={locale==='ar'?'rtl':'ltr'} className="min-h-screen bg-white text-[#203b4d]">
 <BosphorasTravelGuideHeader locale={locale} slug="smartrate" allowedLanguages={travelLanguageInfo.map(l=>l.code)}/>
 <main>
  <section className="overflow-hidden bg-[#111c29] text-white">
   <div className="container-editorial grid items-center gap-10 py-16 md:py-24 lg:grid-cols-2">
    <div>
     <p className="mb-4 text-sm font-semibold tracking-widest text-[#ff91ba]">BOSPHORAS / SMART RATE</p>
     <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Bosphoras SmartRate™</h1>
     <p className="mt-3 text-sm tracking-wide text-white/65">Intelligent Travel Pricing Technology</p>
     <h2 className="mt-8 text-2xl font-semibold sm:text-4xl">{e[0]}</h2><p className="mt-2 text-xl text-[#ff91ba]">{t[1]}</p>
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
  <section className="border-b border-[#eadfe5] bg-[#f8f9fb]">
   <div className="container-editorial py-10">
    <div className="grid gap-5 sm:grid-cols-3">
     {[['2.9M+',e[1],Globe2],['190',e[2],Globe2],['24/7',e[3],Clock3]].map(([value,label,Icon],i)=>{const MetricIcon=Icon as typeof Globe2;return <div key={i} className="rounded-2xl border border-[#e3e6ea] bg-white p-6 text-center"><MetricIcon size={24} className="mx-auto text-[#BF0D51]"/><p className="mt-3 text-4xl font-bold tracking-tight text-[#203b4d]">{String(value)}</p><p className="mt-2 text-sm text-[#576b77]">{String(label)}</p></div>;})}
    </div>
    <p className="mt-4 text-center text-xs text-[#576b77]"><a href="https://nuitee.com/" target="_blank" rel="noopener noreferrer" className="underline">{e[15]}: Nuitée</a></p>
   </div>
  </section>
  <section className="container-editorial py-14 md:py-20">
   <p className="text-center text-sm font-semibold tracking-wider text-[#BF0D51]">DETECT / CAPTURE / LOCK / SECURE</p>
   <h2 className="mt-3 text-center text-3xl font-bold">{t[11]}</h2>
   <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {icons.map((Icon,i)=><article key={i} className="rounded-2xl border border-[#eadfe5] p-6"><Icon className="mb-5 text-[#BF0D51]" size={32} strokeWidth={1.6}/><p className="text-xs font-semibold tracking-wider text-[#BF0D51]">0{i+1} / {['DETECT','CAPTURE','LOCK','SECURE'][i]}</p><h3 className="mt-2 text-xl font-bold">{i===3?e[4]:t[5+i*2]}</h3><p className="mt-2 leading-7 text-[#576b77]">{i===3?e[5]:t[6+i*2]}</p></article>)}
   </div>
   <p className="mx-auto mt-8 max-w-3xl text-center leading-7 text-[#576b77]">{t[12]}</p>
  </section>
  <section className="border-y border-[#eadfe5] bg-[#111c29] text-white">
   <div className="container-editorial grid gap-8 py-14 md:grid-cols-2 md:items-center">
    <div><p className="text-sm font-semibold tracking-widest text-[#ff91ba]">SMART RATE / VISION</p><h2 className="mt-4 text-3xl font-bold">{e[6]}</h2><p className="mt-4 leading-8 text-white/80">{e[7]}</p></div>
    <div className="rounded-3xl border border-white/15 bg-white/5 p-7">
     <div className="grid gap-3">{['DETECT','CAPTURE','LOCK','SECURE'].map((name,i)=>{const Icon=icons[i];return <div key={name} className="flex items-center gap-4 rounded-xl border border-white/10 p-4"><Icon size={22} className="text-[#ff91ba]"/><span className="text-xs font-semibold tracking-widest text-white/60">0{i+1}</span><span className="font-semibold">{name}</span><span className="ms-auto text-sm text-white/80">{i===3?e[4]:t[5+i*2]}</span></div>;})}</div>
     <p className="mt-4 text-xs text-white/75">{t[4]}</p>
    </div>
   </div>
  </section>
  <section className="container-editorial py-14 md:py-20">
   <h2 className="text-center text-3xl font-bold">{e[8]}</h2>
   <div className="mx-auto mt-8 max-w-3xl divide-y divide-[#eadfe5] rounded-2xl border border-[#eadfe5] px-6">
    {faq.map(([question,answer])=><details key={question} className="py-5"><summary className="cursor-pointer font-semibold text-[#203b4d]">{question}</summary><p className="mt-3 leading-7 text-[#576b77]">{answer}</p></details>)}
   </div>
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
