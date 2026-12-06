import styles from './SmartRatePage.module.css';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Radar, Zap, LockKeyhole, Globe2, Clock3, Database, Activity, Cpu, CheckCircle2, Scale, Layers3, Plane, BedDouble } from 'lucide-react';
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
const engine:Record<TravelLocale,string[]> = {
  "fr": [
    "Les prix bougent. Notre ambition : les intercepter.",
    "SmartRate est notre projet de moteur tarifaire : analyser en continu les prix et les disponibilités du réseau, repérer les opportunités, puis valider le tarif choisi avant la réservation.",
    "Scan continu",
    "Surveiller les variations de prix et de disponibilité, par destination et dates de séjour.",
    "Capture intelligente",
    "Identifier les offres compétitives à conditions comparables : chambre, taxes et annulation.",
    "Validation & verrouillage",
    "Lorsque le voyageur valide son choix, revérifier le tarif auprès du fournisseur. Si le prix est accepté en pré-réservation, il peut être maintenu pendant sa fenêtre de validité.",
    "Du prix dynamique au prix confirmé",
    "Avant validation, le prix peut évoluer. Après confirmation de la réservation, le tarif convenu s’applique selon les conditions acceptées.",
    "Flux tarifaire simulé",
    "Offre détectée",
    "Validation fournisseur",
    "Tarif temporairement maintenu",
    "Marché dynamique",
    "Prix validé",
    "Un moteur pensé pour fonctionner sans interruption",
    "Le projet SmartRate vise une analyse 24/7 des flux de disponibilité et de prix, avec normalisation des offres, détection des variations et contrôle au moment de réserver. Ce moteur propriétaire n’est pas encore en service.",
    "Données du réseau",
    "Offres comparables",
    "Contrôle tarifaire",
    "150+",
    "Marchés sources du partenaire",
    "Architecture cible",
    "Le tarif affiché est-il garanti ?",
    "Le tarif affiché n’est pas garanti avant validation. Si la pré-réservation retourne un prix différent, le voyageur doit l’accepter avant de confirmer. Une réservation confirmée conserve le prix convenu, sous réserve des conditions applicables."
  ],
  "en": [
    "Prices move. Our ambition is to intercept them.",
    "SmartRate is our pricing engine project: continuously analyse network rates and availability, identify opportunities and validate the selected rate before booking.",
    "Continuous scan",
    "Monitor price and availability changes by destination and stay dates.",
    "Intelligent capture",
    "Identify competitive offers with equivalent room, taxes and cancellation terms.",
    "Validate & lock",
    "When a traveller selects an offer, recheck the rate with the supplier. If accepted at prebooking, the price can be held during its validity window.",
    "From dynamic to confirmed pricing",
    "Before validation, prices may change. Once the booking is confirmed, the agreed rate applies under the accepted terms.",
    "Simulated rate stream",
    "Offer detected",
    "Supplier validation",
    "Rate temporarily held",
    "Dynamic market",
    "Validated rate",
    "An engine designed for continuous operation",
    "SmartRate aims to analyse availability and pricing streams 24/7, normalise offers, detect changes and recheck rates at booking. This proprietary engine is not yet operational.",
    "Network data",
    "Comparable offers",
    "Rate validation",
    "150+",
    "Partner source markets",
    "Target architecture",
    "Is the displayed price guaranteed?",
    "The displayed rate is not guaranteed before validation. If prebooking returns a different price, the traveller must accept it before confirming. A confirmed reservation retains the agreed price subject to applicable terms."
  ],
  "tr": [
    "Fiyatlar değişir. Hedefimiz onları yakalamak.",
    "SmartRate, ağdaki fiyat ve müsaitliği sürekli analiz etmeyi, fırsatları belirlemeyi ve seçilen fiyatı rezervasyon öncesinde doğrulamayı amaçlayan projemizdir.",
    "Kesintisiz tarama",
    "Destinasyon ve konaklama tarihlerine göre fiyat ve müsaitlik değişimlerini izle.",
    "Akıllı yakalama",
    "Oda, vergi ve iptal koşulları eşdeğer avantajlı teklifleri belirle.",
    "Doğrula ve sabitle",
    "Gezgin teklif seçtiğinde fiyatı sağlayıcıyla yeniden doğrula. Ön rezervasyonda kabul edilen fiyat geçerlilik süresince tutulabilir.",
    "Dinamik fiyattan onaylı fiyata",
    "Doğrulama öncesi fiyat değişebilir. Rezervasyon onaylanınca kabul edilen koşullardaki fiyat geçerlidir.",
    "Örnek fiyat akışı",
    "Teklif tespit edildi",
    "Sağlayıcı doğrulaması",
    "Fiyat geçici olarak tutuldu",
    "Dinamik piyasa",
    "Doğrulanmış fiyat",
    "Kesintisiz çalışmak üzere tasarlanan motor",
    "SmartRate projesi 7/24 fiyat ve müsaitlik analizi, teklif eşleştirme, değişim tespiti ve rezervasyon öncesi kontrolü hedefler. Bu özel motor henüz devrede değildir.",
    "Ağ verileri",
    "Eşdeğer teklifler",
    "Fiyat doğrulaması",
    "150+",
    "İş ortağının kaynak pazarları",
    "Hedef mimari",
    "Gösterilen fiyat garantili mi?",
    "Doğrulamadan önce garanti edilmez. Ön rezervasyonda farklı fiyat çıkarsa gezgin onaydan önce kabul etmelidir. Onaylanan rezervasyonda geçerli koşullara tabi anlaşılmış fiyat uygulanır."
  ],
  "de": [
    "Preise bewegen sich. Wir wollen sie abfangen.",
    "SmartRate ist unser Projekt für kontinuierliche Analyse von Preisen und Verfügbarkeit, Erkennung von Chancen und Tarifprüfung vor der Buchung.",
    "Kontinuierlicher Scan",
    "Preis- und Verfügbarkeitsänderungen nach Reiseziel und Datum beobachten.",
    "Intelligente Erfassung",
    "Attraktive Angebote mit vergleichbaren Zimmern, Steuern und Stornobedingungen erkennen.",
    "Prüfen und halten",
    "Bei Auswahl den Tarif beim Anbieter erneut prüfen. Ein bei der Vorbuchung bestätigter Tarif kann innerhalb seiner Gültigkeitsfrist gehalten werden.",
    "Vom dynamischen zum bestätigten Preis",
    "Vor der Prüfung können Preise schwanken. Nach Buchungsbestätigung gilt der vereinbarte Preis gemäß den akzeptierten Bedingungen.",
    "Simulierter Preisfluss",
    "Angebot erkannt",
    "Anbieterprüfung",
    "Tarif vorübergehend gehalten",
    "Dynamischer Markt",
    "Geprüfter Tarif",
    "Für kontinuierlichen Betrieb konzipiert",
    "SmartRate soll Preis- und Verfügbarkeitsdaten rund um die Uhr analysieren, Angebote abgleichen und Tarife vor Buchung prüfen. Die eigene Engine ist noch nicht in Betrieb.",
    "Netzwerkdaten",
    "Vergleichbare Angebote",
    "Tarifprüfung",
    "150+",
    "Quellmärkte des Partners",
    "Zielarchitektur",
    "Ist der angezeigte Preis garantiert?",
    "Vor der Prüfung nicht. Ändert sich der Preis bei der Vorbuchung, muss er vor der Bestätigung akzeptiert werden. Nach Bestätigung gilt der vereinbarte Preis gemäß den geltenden Bedingungen."
  ],
  "es": [
    "Los precios cambian. Queremos capturarlos.",
    "SmartRate es nuestro proyecto de motor de precios para analizar continuamente tarifas y disponibilidad, detectar oportunidades y validar la tarifa elegida antes de reservar.",
    "Escaneo continuo",
    "Seguir los cambios de precio y disponibilidad por destino y fechas.",
    "Captura inteligente",
    "Detectar ofertas competitivas con habitación, impuestos y condiciones equivalentes.",
    "Validar y bloquear",
    "Al seleccionar una oferta, volver a verificar la tarifa con el proveedor. Si se acepta en la prereserva, puede mantenerse durante su plazo de validez.",
    "Del precio dinámico al confirmado",
    "Antes de validar, el precio puede cambiar. Una vez confirmada la reserva, se aplica el precio acordado según las condiciones aceptadas.",
    "Flujo de precios simulado",
    "Oferta detectada",
    "Validación del proveedor",
    "Tarifa retenida temporalmente",
    "Mercado dinámico",
    "Tarifa validada",
    "Un motor diseñado para funcionar sin interrupción",
    "SmartRate aspira a analizar precios y disponibilidad 24/7, normalizar ofertas, detectar cambios y verificar tarifas antes de reservar. El motor propio aún no está operativo.",
    "Datos de la red",
    "Ofertas equivalentes",
    "Validación de tarifa",
    "150+",
    "Mercados de origen del socio",
    "Arquitectura objetivo",
    "¿Está garantizado el precio mostrado?",
    "No antes de validarlo. Si la prereserva devuelve otro precio, debe aceptarse antes de confirmar. La reserva confirmada mantiene el precio acordado sujeto a las condiciones aplicables."
  ],
  "it": [
    "I prezzi cambiano. Vogliamo intercettarli.",
    "SmartRate è il nostro progetto di motore tariffario per analizzare continuamente prezzi e disponibilità, individuare opportunità e convalidare la tariffa prima della prenotazione.",
    "Scansione continua",
    "Monitorare prezzi e disponibilità per destinazione e date.",
    "Cattura intelligente",
    "Individuare offerte competitive a parità di camera, tasse e condizioni.",
    "Convalida e blocco",
    "Quando il viaggiatore sceglie, verificare nuovamente la tariffa con il fornitore. Se accettata in pre-prenotazione, può essere mantenuta entro la validità.",
    "Dal prezzo dinamico al prezzo confermato",
    "Prima della convalida il prezzo può cambiare. Dopo la conferma vale il prezzo concordato secondo le condizioni accettate.",
    "Flusso tariffario simulato",
    "Offerta rilevata",
    "Verifica del fornitore",
    "Tariffa temporaneamente mantenuta",
    "Mercato dinamico",
    "Tariffa convalidata",
    "Un motore progettato per operare senza interruzioni",
    "SmartRate mira ad analizzare prezzi e disponibilità 24/7, normalizzare offerte, rilevare cambiamenti e verificare le tariffe prima di prenotare. Il motore proprietario non è ancora operativo.",
    "Dati della rete",
    "Offerte comparabili",
    "Verifica tariffa",
    "150+",
    "Mercati di origine del partner",
    "Architettura obiettivo",
    "Il prezzo mostrato è garantito?",
    "Non prima della verifica. Se la pre-prenotazione restituisce un prezzo diverso, va accettato prima della conferma. La prenotazione confermata mantiene il prezzo concordato secondo le condizioni applicabili."
  ],
  "pt": [
    "Os preços mudam. Queremos capturá-los.",
    "SmartRate é nosso projeto de motor tarifário para analisar continuamente preços e disponibilidade, identificar oportunidades e validar a tarifa antes da reserva.",
    "Busca contínua",
    "Acompanhar mudanças de preço e disponibilidade por destino e datas.",
    "Captura inteligente",
    "Identificar ofertas competitivas com quarto, impostos e condições equivalentes.",
    "Validar e bloquear",
    "Ao selecionar uma oferta, verificar novamente a tarifa com o fornecedor. Se aceita na pré-reserva, pode ser mantida dentro do prazo de validade.",
    "Do preço dinâmico ao confirmado",
    "Antes da validação, o preço pode mudar. Após confirmar a reserva, vale o preço acordado conforme as condições aceitas.",
    "Fluxo de preços simulado",
    "Oferta detectada",
    "Validação do fornecedor",
    "Tarifa mantida temporariamente",
    "Mercado dinâmico",
    "Tarifa validada",
    "Um motor projetado para operação contínua",
    "SmartRate busca analisar preços e disponibilidade 24/7, normalizar ofertas, detectar mudanças e verificar tarifas antes da reserva. O motor próprio ainda não está em operação.",
    "Dados da rede",
    "Ofertas equivalentes",
    "Validação de tarifa",
    "150+",
    "Mercados de origem do parceiro",
    "Arquitetura pretendida",
    "O preço exibido é garantido?",
    "Não antes da validação. Se a pré-reserva retornar um preço diferente, ele deve ser aceito antes da confirmação. A reserva confirmada mantém o preço acordado conforme as condições aplicáveis."
  ],
  "ru": [
    "Цены меняются. Наша цель — перехватывать их.",
    "SmartRate — проект системы непрерывного анализа цен и наличия, поиска выгодных предложений и проверки выбранного тарифа перед бронированием.",
    "Непрерывное сканирование",
    "Отслеживать цены и наличие по направлениям и датам.",
    "Умный перехват",
    "Находить выгодные предложения с сопоставимыми номерами, налогами и условиями отмены.",
    "Проверка и фиксация",
    "При выборе предложения повторно проверить тариф у поставщика. Если он подтверждён при предварительном бронировании, его можно удерживать в пределах срока действия.",
    "От динамической цены к подтверждённой",
    "До проверки цена может меняться. После подтверждения бронирования действует согласованная цена на принятых условиях.",
    "Имитация потока цен",
    "Предложение найдено",
    "Проверка поставщиком",
    "Тариф временно удерживается",
    "Динамический рынок",
    "Проверенный тариф",
    "Система для непрерывной работы",
    "SmartRate нацелен на круглосуточный анализ цен и наличия, сопоставление предложений, обнаружение изменений и проверку тарифов. Собственная система ещё не запущена.",
    "Данные сети",
    "Сопоставимые предложения",
    "Проверка тарифа",
    "150+",
    "Рынки происхождения партнёра",
    "Целевая архитектура",
    "Гарантирована ли отображаемая цена?",
    "До проверки — нет. Если при предварительном бронировании цена изменилась, её нужно принять до подтверждения. После подтверждения действует согласованная цена согласно применимым условиям."
  ],
  "ar": [
    "الأسعار تتحرك. وطموحنا اقتناصها.",
    "SmartRate مشروع محرك تسعير لتحليل الأسعار والتوافر باستمرار، واكتشاف الفرص والتحقق من السعر المختار قبل الحجز.",
    "مسح مستمر",
    "متابعة تغيرات الأسعار والتوافر حسب الوجهة والتواريخ.",
    "اقتناص ذكي",
    "تحديد العروض التنافسية المتكافئة في الغرفة والضرائب وشروط الإلغاء.",
    "التحقق والتثبيت",
    "عند اختيار العرض يُعاد التحقق من السعر لدى المورد. إذا قُبل في الحجز المسبق، يمكن الاحتفاظ به خلال فترة صلاحيته.",
    "من السعر المتغير إلى السعر المؤكد",
    "قد يتغير السعر قبل التحقق. بعد تأكيد الحجز يسري السعر المتفق عليه وفق الشروط المقبولة.",
    "محاكاة تدفق الأسعار",
    "اكتشاف العرض",
    "تحقق المورد",
    "تثبيت مؤقت للسعر",
    "سوق متغير",
    "سعر متحقق منه",
    "محرك مصمم للعمل المستمر",
    "يهدف SmartRate إلى تحليل الأسعار والتوافر على مدار الساعة، ومطابقة العروض واكتشاف التغيرات والتحقق من الأسعار. المحرك الخاص بنا لم يدخل الخدمة بعد.",
    "بيانات الشبكة",
    "عروض متكافئة",
    "التحقق من السعر",
    "150+",
    "أسواق المصدر لدى الشريك",
    "البنية المستهدفة",
    "هل السعر المعروض مضمون؟",
    "ليس قبل التحقق. إذا أعاد الحجز المسبق سعراً مختلفاً، يجب قبوله قبل التأكيد. يحتفظ الحجز المؤكد بالسعر المتفق عليه وفق الشروط السارية."
  ],
  "zh": [
    "价格不断变化。我们的目标是及时捕捉。",
    "SmartRate 是我们的定价引擎项目，旨在持续分析网络价格与库存、发现优惠机会，并在预订前核实所选价格。",
    "持续扫描",
    "按目的地和入住日期追踪价格及库存变化。",
    "智能捕捉",
    "识别房型、税费及取消条件相同的优惠报价。",
    "核价与锁定",
    "旅客选择报价时，向供应商重新核实价格。预订前核价成功后，可在有效期内暂时保留价格。",
    "从动态价格到确认价格",
    "核价前价格可能变化。预订确认后，按已接受的条款执行约定价格。",
    "模拟价格流",
    "发现报价",
    "供应商核价",
    "暂时保留价格",
    "动态市场",
    "已核实价格",
    "为持续运行而设计的引擎",
    "SmartRate 旨在全天候分析价格与库存、匹配报价、发现变化并在预订前核价。自研引擎尚未投入运行。",
    "网络数据",
    "同等报价",
    "价格核实",
    "150+",
    "合作伙伴客源市场",
    "目标架构",
    "显示的价格有保证吗？",
    "核价前没有保证。如果预订前核价返回不同价格，旅客必须在确认前接受。已确认的预订按照适用条款保留约定价格。"
  ]
};
const suite: Record<TravelLocale,string[]> = {
  "fr": [
    "Quatre technologies. Une seule intelligence tarifaire.",
    "SmartRate™ est la suite technologique que Bosphoras développe pour détecter, comparer, sélectionner et verrouiller les tarifs de voyage. Quatre modules spécialisés, une architecture commune.",
    "Détection continue",
    "Surveiller les flux de prix et de disponibilité pour identifier les opportunités tarifaires dès leur apparition.",
    "Analyse comparative",
    "Évaluer les offres équivalentes selon le prix total, la chambre, les taxes, les conditions fournisseurs et le rapport qualité-prix.",
    "Sélection intelligente",
    "Classer les offres pertinentes et les présenter au voyageur au moment de sa recherche.",
    "Validation tarifaire",
    "Revérifier le tarif sélectionné auprès du fournisseur et, si la pré-réservation le permet, le maintenir pendant sa fenêtre de validité.",
    "Une architecture conçue par Bosphoras, en développement"
  ],
  "en": [
    "Four technologies. One pricing intelligence.",
    "SmartRate™ is the technology suite Bosphoras is developing to detect, compare, surface and lock travel rates. Four specialised modules, one shared architecture.",
    "Continuous detection",
    "Monitor price and availability streams to identify competitive opportunities as they emerge.",
    "Comparative analysis",
    "Evaluate equivalent offers by total price, room type, taxes, supplier conditions and value.",
    "Intelligent selection",
    "Rank relevant offers and present them to travellers at the time of search.",
    "Rate validation",
    "Recheck the selected rate with the supplier and, where prebooking supports it, hold it during its validity window.",
    "An architecture designed by Bosphoras, in development"
  ],
  "tr": [
    "Dört teknoloji. Tek fiyat zekâsı.",
    "SmartRate™, Bosphoras'ın seyahat fiyatlarını tespit etmek, karşılaştırmak, öne çıkarmak ve sabitlemek için geliştirdiği teknoloji paketidir. Dört özel modül, tek mimari.",
    "Sürekli tespit",
    "Fiyat ve müsaitlik akışlarını izleyerek avantajlı fırsatları ortaya çıktığı anda belirlemek.",
    "Karşılaştırmalı analiz",
    "Eşdeğer teklifleri toplam fiyat, oda, vergi, sağlayıcı koşulları ve fiyat-performansa göre değerlendirmek.",
    "Akıllı seçim",
    "İlgili teklifleri sıralamak ve arama sırasında yolcuya sunmak.",
    "Fiyat doğrulama",
    "Seçilen fiyatı sağlayıcıyla tekrar doğrulamak ve ön rezervasyon destekliyorsa geçerlilik süresince tutmak.",
    "Bosphoras tarafından tasarlanan, geliştirme aşamasındaki mimari"
  ],
  "de": [
    "Vier Technologien. Eine Preisintelligenz.",
    "SmartRate™ ist die Technologiesuite, die Bosphoras zur Erkennung, zum Vergleich, zur Auswahl und zur Sicherung von Reisepreisen entwickelt. Vier spezialisierte Module, eine Architektur.",
    "Kontinuierliche Erkennung",
    "Preis- und Verfügbarkeitsdaten beobachten, um attraktive Angebote frühzeitig zu erkennen.",
    "Vergleichsanalyse",
    "Gleichwertige Angebote nach Gesamtpreis, Zimmer, Steuern, Anbieterbedingungen und Preis-Leistung bewerten.",
    "Intelligente Auswahl",
    "Relevante Angebote sortieren und bei der Suche anzeigen.",
    "Tarifprüfung",
    "Den gewählten Tarif erneut beim Anbieter prüfen und ihn, sofern die Vorbuchung dies erlaubt, innerhalb der Gültigkeitsfrist halten.",
    "Von Bosphoras konzipierte Architektur in Entwicklung"
  ],
  "es": [
    "Cuatro tecnologías. Una inteligencia de precios.",
    "SmartRate™ es la suite tecnológica que Bosphoras desarrolla para detectar, comparar, destacar y retener tarifas de viaje. Cuatro módulos especializados, una arquitectura.",
    "Detección continua",
    "Supervisar precios y disponibilidad para identificar oportunidades cuando aparecen.",
    "Análisis comparativo",
    "Evaluar ofertas equivalentes según precio total, habitación, impuestos, condiciones y relación calidad-precio.",
    "Selección inteligente",
    "Ordenar las ofertas relevantes y presentarlas al viajero durante la búsqueda.",
    "Validación de tarifas",
    "Volver a comprobar la tarifa con el proveedor y mantenerla durante su validez cuando la prereserva lo permita.",
    "Arquitectura diseñada por Bosphoras, en desarrollo"
  ],
  "it": [
    "Quattro tecnologie. Un’unica intelligenza tariffaria.",
    "SmartRate™ è la suite tecnologica che Bosphoras sta sviluppando per rilevare, confrontare, selezionare e bloccare le tariffe. Quattro moduli specializzati, un’unica architettura.",
    "Rilevamento continuo",
    "Monitorare prezzi e disponibilità per individuare opportunità quando emergono.",
    "Analisi comparativa",
    "Valutare offerte equivalenti per prezzo totale, camera, imposte, condizioni e rapporto qualità-prezzo.",
    "Selezione intelligente",
    "Ordinare le offerte pertinenti e presentarle al viaggiatore durante la ricerca.",
    "Convalida tariffaria",
    "Verificare nuovamente la tariffa con il fornitore e mantenerla entro la validità quando la pre-prenotazione lo consente.",
    "Architettura progettata da Bosphoras, in sviluppo"
  ],
  "pt": [
    "Quatro tecnologias. Uma inteligência de preços.",
    "SmartRate™ é a suíte tecnológica que a Bosphoras está desenvolvendo para detectar, comparar, destacar e bloquear tarifas. Quatro módulos especializados, uma arquitetura.",
    "Detecção contínua",
    "Monitorar preços e disponibilidade para identificar oportunidades quando surgem.",
    "Análise comparativa",
    "Avaliar ofertas equivalentes por preço total, quarto, impostos, condições e custo-benefício.",
    "Seleção inteligente",
    "Classificar ofertas relevantes e apresentá-las ao viajante durante a busca.",
    "Validação tarifária",
    "Verificar novamente a tarifa com o fornecedor e mantê-la durante a validade quando a pré-reserva permitir.",
    "Arquitetura projetada pela Bosphoras, em desenvolvimento"
  ],
  "ru": [
    "Четыре технологии. Единая система анализа цен.",
    "SmartRate™ — технологический комплекс, который Bosphoras разрабатывает для обнаружения, сравнения, отбора и фиксации тарифов. Четыре специализированных модуля, единая архитектура.",
    "Непрерывное обнаружение",
    "Отслеживать цены и наличие для выявления выгодных предложений при их появлении.",
    "Сравнительный анализ",
    "Оценивать сопоставимые предложения по полной цене, номеру, налогам, условиям и соотношению цены и качества.",
    "Умный отбор",
    "Ранжировать подходящие предложения и показывать их путешественнику при поиске.",
    "Проверка тарифа",
    "Повторно проверять тариф у поставщика и удерживать его в пределах срока действия, если это позволяет предварительное бронирование.",
    "Архитектура Bosphoras, находящаяся в разработке"
  ],
  "ar": [
    "أربع تقنيات. منظومة ذكية واحدة للتسعير.",
    "SmartRate™ منظومة تقنية تطورها Bosphoras لاكتشاف أسعار السفر ومقارنتها وإبرازها وتثبيتها. أربع وحدات متخصصة وبنية مشتركة.",
    "اكتشاف مستمر",
    "متابعة تدفقات الأسعار والتوافر لاكتشاف الفرص عند ظهورها.",
    "تحليل مقارن",
    "تقييم العروض المتكافئة وفق السعر الإجمالي والغرفة والضرائب والشروط والقيمة.",
    "اختيار ذكي",
    "ترتيب العروض المناسبة وعرضها للمسافر عند البحث.",
    "التحقق من السعر",
    "إعادة التحقق من السعر لدى المورد وتثبيته خلال فترة صلاحيته إذا أتاح الحجز المسبق ذلك.",
    "بنية من تصميم Bosphoras قيد التطوير"
  ],
  "zh": [
    "四项技术，一套智能定价体系。",
    "SmartRate™ 是 Bosphoras 正在开发的技术套件，用于发现、比较、筛选和锁定旅行价格。四个专业模块，共享一套架构。",
    "持续发现",
    "监测价格和库存数据，在优惠机会出现时识别它。",
    "比较分析",
    "根据总价、房型、税费、供应商条款和性价比评估同等报价。",
    "智能筛选",
    "对相关报价排序，并在旅客搜索时呈现。",
    "价格核实",
    "向供应商重新核实所选价格，并在预订前核价机制支持时于有效期内保留价格。",
    "由 Bosphoras 设计、正在开发的技术架构"
  ]
};
const moreFaq:Record<TravelLocale,string[]> = {
  "fr": [
    "SmartRate™ est-il disponible pour les vols ?",
    "Les vols font partie des prochaines extensions prévues. Leur ouverture dépendra des tests et de la validation technique ; aucune date n’est annoncée.",
    "Que compare SmartRate Compare™ ?",
    "Les offres à conditions équivalentes : dates, occupation, type de chambre, taxes, prestations et annulation.",
    "SmartRate garantit-il toujours le prix le plus bas ?",
    "Non. Les tarifs et disponibilités évoluent. L’objectif est de repérer les offres compétitives, sans garantie du prix le plus bas sur tout le marché.",
    "Que se passe-t-il si le prix change avant la réservation ?",
    "Le nouveau montant doit être présenté et accepté avant confirmation. Une fois la réservation confirmée, le tarif convenu s’applique selon les conditions acceptées.",
    "Bosphoras SmartRate™ est-il une technologie Bosphoras ?",
    "Oui, SmartRate est le nom de notre architecture technologique en développement, composée de quatre modules et conçue autour des données de nos partenaires.",
    "Notre priorité : les hébergements",
    "Extension aux vols prévue"
  ],
  "en": [
    "Is SmartRate™ available for flights?",
    "Flights are among the planned extensions. Availability will depend on testing and technical validation; no release date has been announced.",
    "What does SmartRate Compare™ evaluate?",
    "Equivalent offers: dates, occupancy, room type, taxes, inclusions and cancellation terms.",
    "Does SmartRate always guarantee the lowest price?",
    "No. Rates and availability change. The aim is to identify competitive offers without guaranteeing the lowest rate across the entire market.",
    "What happens if a rate changes before booking?",
    "The updated price must be shown and accepted before confirmation. Once confirmed, the agreed rate applies under the accepted booking terms.",
    "Is Bosphoras SmartRate™ a Bosphoras technology?",
    "Yes. SmartRate is the name of our four-module technology architecture in development, designed around partner data.",
    "Our first focus: stays",
    "Flights planned"
  ],
  "tr": [
    "SmartRate™ uçuşlar için kullanılabilir mi?",
    "Uçuşlar planlanan sonraki genişlemeler arasındadır. Açılış test ve teknik doğrulamaya bağlıdır; tarih açıklanmamıştır.",
    "SmartRate Compare™ neyi karşılaştırır?",
    "Eşdeğer teklifler: tarihler, kişi sayısı, oda tipi, vergiler, hizmetler ve iptal koşulları.",
    "SmartRate her zaman en düşük fiyatı garanti eder mi?",
    "Hayır. Fiyat ve müsaitlik değişir. Hedef rekabetçi teklifleri belirlemektir, tüm piyasadaki en düşük fiyat garanti edilmez.",
    "Rezervasyon öncesi fiyat değişirse ne olur?",
    "Güncel fiyat onaydan önce gösterilmeli ve kabul edilmelidir. Onaydan sonra kabul edilen koşullara göre anlaşılmış fiyat uygulanır.",
    "SmartRate™ Bosphoras teknolojisi mi?",
    "Evet. SmartRate, iş ortağı verileri etrafında tasarlanan, geliştirme aşamasındaki dört modüllü mimarimizin adıdır.",
    "İlk önceliğimiz: konaklama",
    "Uçuşlar planlanıyor"
  ],
  "de": [
    "Ist SmartRate™ für Flüge verfügbar?",
    "Flüge sind als Erweiterung geplant. Die Freigabe hängt von Tests und technischer Validierung ab; ein Termin wurde nicht angekündigt.",
    "Was vergleicht SmartRate Compare™?",
    "Gleichwertige Angebote: Daten, Belegung, Zimmerart, Steuern, Leistungen und Stornobedingungen.",
    "Garantiert SmartRate immer den niedrigsten Preis?",
    "Nein. Preise und Verfügbarkeit ändern sich. Ziel sind attraktive Angebote, keine Garantie für den niedrigsten Marktpreis.",
    "Was passiert bei einer Preisänderung vor der Buchung?",
    "Der aktualisierte Preis muss vor der Bestätigung angezeigt und akzeptiert werden. Danach gilt der vereinbarte Preis nach den akzeptierten Bedingungen.",
    "Ist SmartRate™ eine Bosphoras-Technologie?",
    "Ja. SmartRate bezeichnet unsere in Entwicklung befindliche Vier-Modul-Architektur auf Basis von Partnerdaten.",
    "Erster Schwerpunkt: Unterkünfte",
    "Flüge geplant"
  ],
  "es": [
    "¿Está SmartRate™ disponible para vuelos?",
    "Los vuelos forman parte de las ampliaciones previstas. Su lanzamiento depende de pruebas y validación técnica; no se ha anunciado fecha.",
    "¿Qué compara SmartRate Compare™?",
    "Ofertas equivalentes: fechas, ocupación, habitación, impuestos, servicios y cancelación.",
    "¿SmartRate garantiza siempre el precio más bajo?",
    "No. Precios y disponibilidad cambian. El objetivo es identificar ofertas competitivas, sin garantizar el menor precio de todo el mercado.",
    "¿Qué pasa si cambia el precio antes de reservar?",
    "El nuevo precio debe mostrarse y aceptarse antes de confirmar. Después se aplica el precio acordado según las condiciones aceptadas.",
    "¿SmartRate™ es tecnología de Bosphoras?",
    "Sí. SmartRate es el nombre de nuestra arquitectura de cuatro módulos en desarrollo, diseñada en torno a datos de socios.",
    "Primera prioridad: alojamientos",
    "Vuelos previstos"
  ],
  "it": [
    "SmartRate™ è disponibile per i voli?",
    "I voli sono tra le estensioni previste. L’apertura dipende dai test e dalla validazione tecnica; non è stata annunciata una data.",
    "Cosa confronta SmartRate Compare™?",
    "Offerte equivalenti: date, occupazione, camera, imposte, servizi e cancellazione.",
    "SmartRate garantisce sempre il prezzo più basso?",
    "No. Prezzi e disponibilità cambiano. L’obiettivo è trovare offerte competitive senza garantire il prezzo minimo dell’intero mercato.",
    "Cosa succede se il prezzo cambia prima della prenotazione?",
    "Il nuovo prezzo deve essere mostrato e accettato prima della conferma. Poi si applica il prezzo concordato secondo le condizioni accettate.",
    "SmartRate™ è una tecnologia Bosphoras?",
    "Sì. SmartRate è il nome della nostra architettura a quattro moduli in sviluppo, basata sui dati dei partner.",
    "Prima priorità: soggiorni",
    "Voli previsti"
  ],
  "pt": [
    "O SmartRate™ está disponível para voos?",
    "Voos estão entre as extensões previstas. A abertura depende de testes e validação técnica; nenhuma data foi anunciada.",
    "O que o SmartRate Compare™ compara?",
    "Ofertas equivalentes: datas, ocupação, quarto, impostos, serviços e condições de cancelamento.",
    "O SmartRate garante sempre o menor preço?",
    "Não. Preços e disponibilidade mudam. O objetivo é identificar ofertas competitivas, sem garantir o menor preço de todo o mercado.",
    "O que acontece se o preço mudar antes da reserva?",
    "O novo preço deve ser mostrado e aceito antes da confirmação. Depois, vale o preço acordado conforme as condições aceitas.",
    "O SmartRate™ é uma tecnologia Bosphoras?",
    "Sim. SmartRate é o nome da nossa arquitetura de quatro módulos em desenvolvimento, baseada em dados dos parceiros.",
    "Primeira prioridade: hospedagem",
    "Voos previstos"
  ],
  "ru": [
    "Доступен ли SmartRate™ для авиабилетов?",
    "Авиабилеты входят в планы расширения. Запуск зависит от тестирования и технической проверки; дата не объявлена.",
    "Что сравнивает SmartRate Compare™?",
    "Сопоставимые предложения: даты, размещение, тип номера, налоги, услуги и условия отмены.",
    "SmartRate всегда гарантирует самую низкую цену?",
    "Нет. Цены и наличие меняются. Цель — находить выгодные предложения, а не гарантировать минимум на всём рынке.",
    "Что происходит при изменении цены до бронирования?",
    "Новую цену необходимо показать и принять до подтверждения. Затем действует согласованная цена на принятых условиях.",
    "SmartRate™ — технология Bosphoras?",
    "Да. SmartRate — название нашей разрабатываемой четырёхмодульной архитектуры на основе партнёрских данных.",
    "Первый приоритет: проживание",
    "Авиабилеты в планах"
  ],
  "ar": [
    "هل SmartRate™ متاح للرحلات الجوية؟",
    "الرحلات الجوية ضمن التوسعات المخطط لها. يعتمد الإطلاق على الاختبارات والتحقق التقني، ولم يعلن موعد.",
    "ماذا يقارن SmartRate Compare™؟",
    "العروض المتكافئة: التواريخ والإشغال ونوع الغرفة والضرائب والخدمات وشروط الإلغاء.",
    "هل يضمن SmartRate دائماً أقل سعر؟",
    "لا. تتغير الأسعار والتوافر. الهدف تحديد عروض تنافسية دون ضمان أقل سعر في السوق بأكمله.",
    "ماذا يحدث إذا تغير السعر قبل الحجز؟",
    "يجب عرض السعر الجديد وقبوله قبل التأكيد. ثم يسري السعر المتفق عليه وفق الشروط المقبولة.",
    "هل SmartRate™ تقنية Bosphoras؟",
    "نعم. SmartRate اسم بنيتنا التقنية ذات الوحدات الأربع قيد التطوير والمصممة حول بيانات الشركاء.",
    "الأولوية الأولى: الإقامة",
    "الرحلات الجوية مخطط لها"
  ],
  "zh": [
    "SmartRate™ 支持航班吗？",
    "航班属于规划中的扩展功能。上线取决于测试和技术验证，目前尚未公布日期。",
    "SmartRate Compare™ 比较什么？",
    "同等条件的报价：日期、入住人数、房型、税费、服务和取消条款。",
    "SmartRate 总能保证最低价吗？",
    "不能。价格和库存不断变化。目标是识别有竞争力的报价，并非保证全市场最低价。",
    "预订前价格变化怎么办？",
    "确认前必须展示新价格并取得旅客同意。确认后按已接受的条款执行约定价格。",
    "SmartRate™ 是 Bosphoras 的技术吗？",
    "是的。SmartRate 是我们正在开发的四模块技术架构的名称，围绕合作伙伴数据设计。",
    "首要方向：住宿",
    "航班功能规划中"
  ]
};
const refined:Record<TravelLocale,string[]> = {
  "fr": [
    "Compagnies aériennes du réseau partenaire",
    "SmartRate™ est la technologie tarifaire de Bosphoras, conçue pour détecter, comparer, sélectionner et valider les opportunités de voyage.",
    "Une architecture pensée pour les flux de prix et de disponibilités : analyse continue, comparaison à conditions équivalentes, sélection des offres et validation tarifaire.",
    "Architecture technologique Bosphoras",
    "SmartRate™ désigne notre architecture tarifaire à quatre modules, conçue par Bosphoras."
  ],
  "en": [
    "Airlines in the partner network",
    "SmartRate™ is Bosphoras pricing technology, designed to detect, compare, surface and validate travel opportunities.",
    "An architecture designed for price and availability streams: continuous analysis, like-for-like comparison, offer selection and rate validation.",
    "Bosphoras technology architecture",
    "SmartRate™ is our four-module pricing architecture, designed by Bosphoras."
  ],
  "tr": [
    "İş ortağı ağındaki havayolları",
    "SmartRate™, seyahat fırsatlarını tespit etmek, karşılaştırmak, öne çıkarmak ve doğrulamak için tasarlanan Bosphoras fiyat teknolojisidir.",
    "Fiyat ve müsaitlik akışlarına yönelik mimari: sürekli analiz, eşdeğer teklif karşılaştırması, teklif seçimi ve fiyat doğrulama.",
    "Bosphoras teknoloji mimarisi",
    "SmartRate™, Bosphoras tarafından tasarlanan dört modüllü fiyat mimarimizin adıdır."
  ],
  "de": [
    "Fluggesellschaften im Partnernetzwerk",
    "SmartRate™ ist die Preistechnologie von Bosphoras zur Erkennung, zum Vergleich, zur Auswahl und zur Prüfung von Reiseangeboten.",
    "Eine Architektur für Preis- und Verfügbarkeitsdaten: kontinuierliche Analyse, Vergleich gleichwertiger Angebote, Auswahl und Tarifprüfung.",
    "Bosphoras-Technologiearchitektur",
    "SmartRate™ bezeichnet unsere von Bosphoras konzipierte Preisarchitektur mit vier Modulen."
  ],
  "es": [
    "Aerolíneas en la red de socios",
    "SmartRate™ es la tecnología de precios de Bosphoras, diseñada para detectar, comparar, destacar y validar oportunidades de viaje.",
    "Una arquitectura diseñada para flujos de precios y disponibilidad: análisis continuo, comparación de ofertas equivalentes, selección y validación.",
    "Arquitectura tecnológica Bosphoras",
    "SmartRate™ es nuestra arquitectura de precios de cuatro módulos, diseñada por Bosphoras."
  ],
  "it": [
    "Compagnie aeree nella rete dei partner",
    "SmartRate™ è la tecnologia tariffaria di Bosphoras, progettata per rilevare, confrontare, selezionare e convalidare opportunità di viaggio.",
    "Un’architettura pensata per i flussi di prezzi e disponibilità: analisi continua, confronto di offerte equivalenti, selezione e convalida.",
    "Architettura tecnologica Bosphoras",
    "SmartRate™ è la nostra architettura tariffaria a quattro moduli, progettata da Bosphoras."
  ],
  "pt": [
    "Companhias aéreas na rede de parceiros",
    "SmartRate™ é a tecnologia de preços da Bosphoras, projetada para detectar, comparar, destacar e validar oportunidades de viagem.",
    "Uma arquitetura pensada para fluxos de preços e disponibilidade: análise contínua, comparação equivalente, seleção e validação.",
    "Arquitetura tecnológica Bosphoras",
    "SmartRate™ é nossa arquitetura de preços de quatro módulos, projetada pela Bosphoras."
  ],
  "ru": [
    "Авиакомпании в партнёрской сети",
    "SmartRate™ — технология ценообразования Bosphoras для обнаружения, сравнения, отбора и проверки выгодных предложений.",
    "Архитектура для потоков цен и наличия: непрерывный анализ, сравнение равнозначных предложений, отбор и проверка тарифов.",
    "Технологическая архитектура Bosphoras",
    "SmartRate™ — наша четырёхмодульная архитектура ценообразования, разработанная Bosphoras."
  ],
  "ar": [
    "شركات طيران ضمن شبكة الشركاء",
    "SmartRate™ تقنية تسعير من Bosphoras مصممة لاكتشاف فرص السفر ومقارنتها وإبرازها والتحقق منها.",
    "بنية مصممة لتدفقات الأسعار والتوافر: تحليل مستمر ومقارنة العروض المتكافئة واختيارها والتحقق من السعر.",
    "البنية التقنية لـ Bosphoras",
    "SmartRate™ اسم بنيتنا للتسعير ذات الوحدات الأربع التي صممتها Bosphoras."
  ],
  "zh": [
    "合作伙伴网络中的航空公司",
    "SmartRate™ 是 Bosphoras 的定价技术，旨在发现、比较、筛选并核实旅行优惠。",
    "面向价格与库存数据流的架构：持续分析、同等条件比较、报价筛选及价格核实。",
    "Bosphoras 技术架构",
    "SmartRate™ 是 Bosphoras 设计的四模块定价架构。"
  ]
};
const moduleStatus:Record<TravelLocale,string> = {"fr":"Modules en préparation","en":"Modules in development","tr":"Modüller geliştirme aşamasında","de":"Module in Entwicklung","es":"Módulos en desarrollo","it":"Moduli in sviluppo","pt":"Módulos em desenvolvimento","ru":"Модули в разработке","ar":"الوحدات قيد التطوير","zh":"模块正在开发中"};
const metricLabels:Record<TravelLocale,string[]> = {
  "fr": [
    "Hébergements",
    "Pays couverts",
    "Compagnies aériennes",
    "Surveillance continue",
    "Illustration",
    "Couverture du réseau de réservation",
    "Fonctionnalité en préparation"
  ],
  "en": [
    "Properties",
    "Countries covered",
    "Airlines",
    "Continuous monitoring",
    "Illustration",
    "Booking network coverage",
    "Planned capability"
  ],
  "tr": [
    "Konaklama tesisi",
    "Kapsanan ülke",
    "Havayolu",
    "Kesintisiz izleme",
    "Örnek gösterim",
    "Rezervasyon ağı kapsamı",
    "Planlanan özellik"
  ],
  "de": [
    "Unterkünfte",
    "Abgedeckte Länder",
    "Fluggesellschaften",
    "Kontinuierliche Überwachung",
    "Illustration",
    "Reichweite des Buchungsnetzwerks",
    "Geplante Funktion"
  ],
  "es": [
    "Alojamientos",
    "Países cubiertos",
    "Aerolíneas",
    "Seguimiento continuo",
    "Ilustración",
    "Cobertura de la red de reservas",
    "Función prevista"
  ],
  "it": [
    "Strutture ricettive",
    "Paesi coperti",
    "Compagnie aeree",
    "Monitoraggio continuo",
    "Illustrazione",
    "Copertura della rete di prenotazione",
    "Funzione prevista"
  ],
  "pt": [
    "Hospedagens",
    "Países cobertos",
    "Companhias aéreas",
    "Monitoramento contínuo",
    "Ilustração",
    "Cobertura da rede de reservas",
    "Recurso planejado"
  ],
  "ru": [
    "Объекты размещения",
    "Страны охвата",
    "Авиакомпании",
    "Непрерывный мониторинг",
    "Иллюстрация",
    "Охват сети бронирования",
    "Планируемая функция"
  ],
  "ar": [
    "أماكن إقامة",
    "دول مشمولة",
    "شركات طيران",
    "مراقبة مستمرة",
    "رسم توضيحي",
    "تغطية شبكة الحجز",
    "ميزة مخطط لها"
  ],
  "zh": [
    "住宿",
    "覆盖国家",
    "航空公司",
    "持续监测",
    "示意图",
    "预订网络覆盖范围",
    "规划中的功能"
  ]
};
export const smartRateLabel = (locale: TravelLocale) => copy[locale][0];
export function smartRateMetadata(locale:TravelLocale): Metadata {
 const t=copy[locale], origin='https://www.bosphoras.com';
 const canonical=origin+travelHref(locale,'smartrate');
 const title='Bosphoras SmartRate™ | '+t[0];
 return {title,description:refined[locale][1],alternates:{canonical,languages:Object.fromEntries(travelLanguageInfo.map(l=>[l.hreflang,origin+travelHref(l.code,'smartrate')]))},openGraph:{title,description:refined[locale][1],url:canonical,type:'website'},robots:{index:true,follow:true}};
}
export function SmartRatePage({locale}:{locale:TravelLocale}){
 const t=copy[locale], e=extra[locale], v=engine[locale], m=suite[locale], q=moreFaq[locale], r=refined[locale], k=metricLabels[locale];
 const stages=[{name:'Detect',Icon:Radar,title:m[2],desc:m[3]},{name:'Compare',Icon:Scale,title:m[4],desc:m[5]},{name:'Surface',Icon:Layers3,title:m[6],desc:m[7]},{name:'Lock',Icon:LockKeyhole,title:m[8],desc:m[9]}];
 const faq=[[v[24],v[25]],[e[11],e[12]],[q[0],q[1]],[q[2],q[3]],[q[4],q[5]],[q[6],q[7]],[q[8],r[4]]];
 const href=bookingCollectionPath(locale)+'?service=hotels';
 return <div lang={travelText(locale).hreflang} dir={locale==='ar'?'rtl':'ltr'} className="min-h-screen bg-white text-[#203b4d]">
 <BosphorasTravelGuideHeader locale={locale} slug="smartrate" allowedLanguages={travelLanguageInfo.map(l=>l.code)}/>
 <main>
  <section className="relative overflow-hidden bg-[#0b1421] text-white">
   <div aria-hidden="true" className={styles.grid}/><div aria-hidden="true" className={styles.scan}><div className={styles.beam}/>{[18,42,66,83].map((y,i)=><div key={y} className={styles.trace} style={{'--y':y+'%','--delay':(-i*1.7)+'s'} as React.CSSProperties}/>)}{Array.from({length:18},(_,i)=><div key={i} className={styles.node} style={{'--x':((i*29+13)%96)+'%','--y':((i*17+8)%90)+'%','--delay':(-i*.37)+'s'} as React.CSSProperties}/>)}</div>
   <div className="container-editorial relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-2">
    <div>
     <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#ff91ba]/30 px-4 py-2 text-xs font-semibold tracking-widest text-[#ff91ba]"><Cpu size={16}/> INTELLIGENT TRAVEL PRICING TECHNOLOGY</div>
     <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Bosphoras <span className="text-[#ff91ba]">SmartRate™</span></h1>
     <h2 className="mt-7 text-2xl font-semibold sm:text-4xl">{e[0]}</h2>
     <p className="mt-4 max-w-xl text-base leading-8 text-slate-300">{r[1]}</p>
     <div className="mt-5 flex flex-wrap gap-2 text-xs"><span className="rounded-full border border-slate-500 px-3 py-1.5">{q[10]}</span><span className="rounded-full border border-[#ff91ba]/40 px-3 py-1.5 text-[#ff91ba]">{q[11]}</span></div><p className="mt-5 text-xl font-semibold">Travel smarter. Pay less.</p>
     <Link href={href} className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#BF0D51] px-6 font-semibold text-white hover:bg-[#a30942]">{t[13]}<ArrowRight size={18}/></Link>
    </div>
    <figure className="rounded-3xl border border-slate-600 bg-[#101e30] p-5 shadow-2xl sm:p-7" dir="ltr">
     <div className="flex flex-wrap items-center justify-between gap-2"><span className="flex items-center gap-2 text-xs font-semibold tracking-widest text-slate-300"><Activity size={16} className="text-[#ff91ba]"/> SMART RATE / ENGINE</span><span className="rounded-full border border-[#ff91ba]/50 px-3 py-1 text-xs text-[#ff91ba]">DEMO</span></div>
     <svg viewBox="0 0 440 250" className="mt-6 w-full" role="img" aria-label={v[10]}>
      {[40,90,140,190].map(y=><line key={y} x1="15" x2="425" y1={y} y2={y} stroke="white" opacity=".13"/>)}
      {[75,135,195,255,315,375].map(x=><line key={x} x1={x} x2={x} y1="20" y2="230" stroke="white" opacity=".07"/>)}
      <rect x="258" y="20" width="167" height="210" rx="8" fill="#ff91ba" opacity=".07"/>
      <path d="M15 70 L48 52 L83 100 L118 44 L153 79 L188 63 L223 174 L258 205 L293 108 L328 130 L363 52 L398 91 L425 69" fill="none" stroke="#a0acbd" strokeWidth="2.5" strokeLinejoin="round" className={styles.chartTrace}/>
      <path d="M258 205 H425" stroke="#ff91ba" strokeWidth="3" fill="none"/>
      <line x1="258" x2="258" y1="20" y2="230" stroke="#ff91ba" strokeDasharray="4 5"/>
      <circle cx="258" cy="205" r="14" fill="#ff91ba" opacity=".2" className="motion-safe:animate-pulse"/>
      <circle cx="258" cy="205" r="5" fill="#ff91ba"/>
      <text x="15" y="28" fill="#a0acbd" fontSize="10">RATE / TIME</text><text x="270" y="194" fill="#ff91ba" fontSize="11">VALIDATED / HOLD</text>
     </svg>
     <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-300"><span><span className="me-2 inline-block h-0.5 w-5 bg-slate-400 align-middle"/>{v[14]}</span><span><span className="me-2 inline-block h-0.5 w-5 bg-[#ff91ba] align-middle"/>{v[15]}</span></div>
     <figcaption className="mt-4 border-t border-white/10 pt-3 text-xs text-slate-300" dir={locale==='ar'?'rtl':'ltr'}>{k[4]} · {v[10]}</figcaption>
    </figure>
   </div>
  </section>
  <section className="border-b border-slate-200 bg-[#f8f9fb]">
   <div className="container-editorial py-10">
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
     {[{value:'2.9M+',label:k[0],Icon:BedDouble},{value:'190',label:k[1],Icon:Globe2},{value:'600+',label:k[2],Icon:Plane},{value:'24/7',label:k[3],Icon:Clock3}].map(({value,label,Icon})=><div key={value} className="rounded-2xl border border-slate-200 bg-white p-6"><Icon size={24} className="text-[#BF0D51]"/><p className="mt-4 text-4xl font-bold tracking-tight">{value}</p><p className="mt-2 text-sm text-slate-600">{label}</p><p className="mt-1 text-xs text-slate-500">{value==='24/7'?k[6]:k[5]}</p></div>)}
    </div>

   </div>
  </section>
  <section className="container-editorial py-14 md:py-20">
   <p className="text-sm font-semibold tracking-widest text-[#BF0D51]">BOSPHORAS SMART RATE / TECHNOLOGY</p>
   <h2 className="mt-3 text-3xl font-bold md:text-4xl">{m[0]}</h2>
   <p className="mt-2 text-sm text-slate-600">{moduleStatus[locale]}</p>
   <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {stages.map(({name,Icon,title,desc},i)=><article key={name} className={styles.module+" relative rounded-2xl border border-slate-200 p-6"}><div className="flex items-center justify-between"><Icon className="text-[#BF0D51]" size={32} strokeWidth={1.6}/><span className="font-mono text-sm text-slate-400">0{i+1}</span></div><p className="mt-6 text-xs font-semibold tracking-wider text-[#BF0D51]">MODULE 0{i+1}</p><h3 className="mt-2 text-xl font-bold">SmartRate {name}™</h3><p className="mt-2 text-sm font-semibold text-slate-700">{title}</p><p className="mt-3 leading-7 text-slate-600">{desc}</p></article>)}
   </div>
   <div className="mt-8 flex items-start gap-4 rounded-2xl border border-[#eadfe5] bg-[#fff5f8] p-6"><CheckCircle2 className="shrink-0 text-[#BF0D51]" size={26}/><p className="leading-7">{v[9]}</p></div>
  </section>
  <section className="relative overflow-hidden bg-[#0b1421] text-white"><div aria-hidden="true" className={styles.grid}/><div aria-hidden="true" className={styles.scan}><div className={styles.beam}/></div>
   <div className="container-editorial relative grid gap-10 py-14 md:py-20 lg:grid-cols-2 lg:items-center">
    <div><p className="text-xs font-semibold tracking-widest text-[#ff91ba]">SMART RATE / ARCHITECTURE</p><h2 className="mt-4 text-3xl font-bold md:text-4xl">{v[16]}</h2><p className="mt-4 leading-8 text-slate-300">{r[2]}</p></div>
    <figure className="rounded-3xl border border-slate-600 bg-[#101e30] p-6">
     <div className="grid gap-3">
      {stages.map(({Icon,title,name},i)=><div key={name} className="flex items-center gap-4 rounded-xl border border-slate-600 p-4"><Icon size={22} className="shrink-0 text-[#ff91ba]"/><span className="font-mono text-xs text-slate-400">0{i+1}</span><div><span className="block text-sm font-semibold">SmartRate {name}™</span><span className="block text-xs text-slate-300">{title}</span></div></div>)}
     </div>
     <figcaption className="mt-4 text-xs text-slate-300">{r[3]}</figcaption>
    </figure>
   </div>
  </section>
  <section className="container-editorial py-14 md:py-20">
   <h2 className="text-3xl font-bold">{e[8]}</h2>
   <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 px-6">
    {faq.map(([question,answer])=><details key={question} className="py-5"><summary className="cursor-pointer font-semibold">{question}</summary><p className="mt-3 leading-7 text-slate-600">{answer}</p></details>)}
   </div>

  </section>
  <section className="border-y border-[#eadfe5] bg-[#fff5f8]">
   <div className="container-editorial py-12 text-center"><p className="text-3xl font-bold tracking-tight md:text-4xl">Travel smarter. Pay less.</p>{locale!=='en'&&<p className="mt-2 text-lg">{t[2]}</p>}<Link href={href} className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#BF0D51] px-6 font-semibold text-white">{t[13]}<ArrowRight size={18}/></Link><p className="mt-3 text-xs text-slate-600">{t[14]}</p></div>
  </section>
 </main><BosphorasTravelFooter locale={locale}/></div>;
}
