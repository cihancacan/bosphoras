import { travelBrandCopy } from '@/lib/travel/travelBrandCopy';
import styles from './SmartRatePage.module.css';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, Radar, Zap, LockKeyhole, Globe2, Clock3, Database, Activity, Cpu, CheckCircle2, Scale, Layers3, Plane, BedDouble } from 'lucide-react';
import { travelHref, travelLanguageInfo, travelText, type TravelLocale } from '@/lib/travel/i18n';
import { BosphorasTravelGuideHeader, BosphorasTravelFooter } from './BosphorasTravelChrome';
import { bookingCollectionPath } from '@/lib/travel/collectionPresentation';

type Copy = [string,string,string,string,string,string,string,string,string,string,string,string,string,string,string];
const copy: Record<TravelLocale, Copy> = {
fr:['Notre technologie','Le bon prix. Au bon moment.','Voyagez plus intelligemment. Payez moins.','Les tarifs évoluent avec la demande et les disponibilités. BosAlgo™ est notre projet de technologie pour mieux identifier les opportunités de réservation.','Simulation du concept · données fictives','Détecter','Analyser les offres disponibles et leurs conditions.','Intercepter','Repérer un tarif intéressant au moment où il apparaît.','Sécuriser','Vérifier à nouveau le prix et, si le fournisseur le permet, le maintenir avant confirmation.','Notre vision technologique','Aujourd’hui, nos tarifs proviennent de partenaires de réservation et notre modèle privilégie des marges réduites. Les fonctions avancées BosAlgo™ sont en développement. Le prix final dépend de la disponibilité et de la confirmation du fournisseur.','Rechercher un hôtel','Les prix peuvent changer avant la confirmation.'],
en:['Our technology','The right price. At the right moment.','Travel smarter. Pay less.','Travel prices move with demand and availability. BosAlgo™ is our technology project to identify valuable booking opportunities more intelligently.','Concept simulation · illustrative data','Detect','Analyse available offers and their conditions.','Capture','Identify an attractive rate when it appears.','Lock','Recheck the price and, where supported by the supplier, hold it before confirmation.','Our technology vision','Today, our rates come from booking partners and our model prioritises reduced margins. Advanced BosAlgo™ features are in development. Final prices depend on availability and supplier confirmation.','Search hotels','Prices may change before confirmation.'],
ru:['Наша технология','Правильная цена. В нужный момент.','Путешествуйте умнее. Платите меньше.','Цены меняются в зависимости от спроса и наличия. BosAlgo™ — наш технологический проект для более эффективного поиска выгодных предложений.','Демонстрация концепции · условные данные','Обнаружить','Анализировать доступные предложения и их условия.','Перехватить','Находить выгодный тариф в момент его появления.','Зафиксировать','Повторно проверять цену и, если поставщик позволяет, удерживать её до подтверждения.','Наше технологическое видение','Сегодня тарифы поступают от партнёров по бронированию, а наша модель предусматривает сниженные наценки. Расширенные функции BosAlgo™ находятся в разработке. Итоговая цена зависит от наличия и подтверждения поставщика.','Найти отель','Цены могут измениться до подтверждения.'],
ar:['تقنيتنا','السعر المناسب. في الوقت المناسب.','سافر بذكاء. ادفع أقل.','تتغير أسعار السفر حسب الطلب والتوافر. BosAlgo™ هو مشروعنا التقني لتحديد فرص الحجز الأفضل بذكاء أكبر.','محاكاة للمفهوم · بيانات توضيحية','اكتشف','تحليل العروض المتاحة وشروطها.','اقتنص','تحديد السعر الجذاب عند ظهوره.','ثبّت','إعادة التحقق من السعر وتثبيته قبل التأكيد إذا أتاح المورد ذلك.','رؤيتنا التقنية','تأتي أسعارنا اليوم من شركاء الحجز ونركز على هوامش ربح منخفضة. ميزات BosAlgo™ المتقدمة قيد التطوير. يعتمد السعر النهائي على التوافر وتأكيد المورد.','ابحث عن فندق','قد تتغير الأسعار قبل التأكيد.'],
de:['Unsere Technologie','Der richtige Preis. Im richtigen Moment.','Clever reisen. Weniger zahlen.','Reisepreise ändern sich mit Nachfrage und Verfügbarkeit. BosAlgo™ ist unser Technologieprojekt, um attraktive Buchungsmöglichkeiten intelligenter zu erkennen.','Konzeptsimulation · Beispieldaten','Erkennen','Verfügbare Angebote und ihre Bedingungen analysieren.','Erfassen','Einen attraktiven Tarif bei seinem Erscheinen erkennen.','Sichern','Den Preis erneut prüfen und, wenn der Anbieter es ermöglicht, bis zur Bestätigung halten.','Unsere technologische Vision','Unsere Tarife stammen heute von Buchungspartnern, und unser Modell setzt auf geringe Margen. Erweiterte BosAlgo™-Funktionen sind in Entwicklung. Der Endpreis hängt von Verfügbarkeit und Anbieterbestätigung ab.','Hotels suchen','Preise können sich vor der Bestätigung ändern.'],
tr:['Teknolojimiz','Doğru fiyat. Doğru zamanda.','Daha akıllı seyahat edin. Daha az ödeyin.','Seyahat fiyatları talebe ve müsaitliğe göre değişir. BosAlgo™ daha avantajlı rezervasyon fırsatlarını akıllıca belirlemeyi amaçlayan teknoloji projemizdir.','Konsept simülasyonu · örnek veriler','Tespit et','Mevcut teklifleri ve koşullarını analiz et.','Yakala','Avantajlı fiyatı ortaya çıktığı anda belirle.','Sabitle','Fiyatı tekrar doğrula ve sağlayıcı izin veriyorsa onay öncesinde sabitle.','Teknoloji vizyonumuz','Bugün fiyatlarımız rezervasyon ortaklarından gelir ve düşük kâr marjlarına öncelik veririz. Gelişmiş BosAlgo™ özellikleri geliştirme aşamasındadır. Nihai fiyat müsaitliğe ve sağlayıcı onayına bağlıdır.','Otel ara','Fiyatlar onay öncesinde değişebilir.'],
es:['Nuestra tecnología','El precio correcto. En el momento adecuado.','Viaja de forma inteligente. Paga menos.','Los precios varían con la demanda y la disponibilidad. BosAlgo™ es nuestro proyecto tecnológico para identificar oportunidades de reserva de forma más inteligente.','Simulación del concepto · datos ilustrativos','Detectar','Analizar las ofertas disponibles y sus condiciones.','Capturar','Identificar una tarifa atractiva cuando aparece.','Asegurar','Verificar nuevamente el precio y mantenerlo antes de la confirmación si el proveedor lo permite.','Nuestra visión tecnológica','Hoy nuestras tarifas proceden de socios de reservas y nuestro modelo prioriza márgenes reducidos. Las funciones avanzadas de BosAlgo™ están en desarrollo. El precio final depende de la disponibilidad y confirmación del proveedor.','Buscar hoteles','Los precios pueden cambiar antes de la confirmación.'],
zh:['我们的技术','合适的价格，恰当的时机。','更聪明地旅行，支付更少。','旅行价格随需求和库存变化。BosAlgo™ 是我们正在开发的技术项目，旨在更智能地发现优质预订机会。','概念演示 · 示例数据','发现','分析可用报价及其条件。','捕捉','在优惠价格出现时识别它。','锁定','重新核实价格，并在供应商支持的情况下于确认前暂时保留价格。','我们的技术愿景','目前我们的价格来自预订合作伙伴，并采用低利润率模式。BosAlgo™ 高级功能正在开发中。最终价格取决于库存和供应商确认。','搜索酒店','价格在确认前可能发生变化。'],
pt:['Nossa tecnologia','O preço certo. No momento certo.','Viaje com inteligência. Pague menos.','Os preços variam conforme a demanda e a disponibilidade. BosAlgo™ é nosso projeto tecnológico para identificar oportunidades de reserva de forma mais inteligente.','Simulação do conceito · dados ilustrativos','Detectar','Analisar ofertas disponíveis e suas condições.','Capturar','Identificar uma tarifa atraente quando surge.','Garantir','Verificar novamente o preço e mantê-lo antes da confirmação, se o fornecedor permitir.','Nossa visão tecnológica','Hoje nossas tarifas vêm de parceiros de reservas e priorizamos margens reduzidas. Recursos avançados do BosAlgo™ estão em desenvolvimento. O preço final depende da disponibilidade e da confirmação do fornecedor.','Buscar hotéis','Os preços podem mudar antes da confirmação.'],
it:['La nostra tecnologia','Il prezzo giusto. Al momento giusto.','Viaggia in modo intelligente. Paga meno.','I prezzi variano con la domanda e la disponibilità. BosAlgo™ è il nostro progetto tecnologico per individuare opportunità di prenotazione in modo più intelligente.','Simulazione del concetto · dati illustrativi','Rilevare','Analizzare le offerte disponibili e le relative condizioni.','Catturare','Individuare una tariffa interessante quando appare.','Bloccare','Verificare nuovamente il prezzo e mantenerlo prima della conferma, se il fornitore lo consente.','La nostra visione tecnologica','Oggi le tariffe provengono dai partner di prenotazione e privilegiamo margini ridotti. Le funzionalità avanzate BosAlgo™ sono in sviluppo. Il prezzo finale dipende dalla disponibilità e dalla conferma del fornitore.','Cerca hotel','I prezzi possono cambiare prima della conferma.']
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
    "BosAlgo surveille-t-il déjà tout le réseau ?",
    "Non. La surveillance continue et la sélection algorithmique font partie du projet BosAlgo en développement. La réservation actuelle repose sur notre réseau partenaire.",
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
    "Does BosAlgo already monitor the entire network?",
    "No. Continuous monitoring and algorithmic selection are part of the BosAlgo project in development. Current booking relies on our partner network.",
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
    "BosAlgo tüm ağı şimdiden izliyor mu?",
    "Hayır. Kesintisiz izleme ve algoritmik seçim geliştirilmekte olan BosAlgo projesinin parçasıdır. Mevcut rezervasyonlar iş ortağı ağımıza dayanır.",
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
    "Überwacht BosAlgo bereits das gesamte Netzwerk?",
    "Nein. Kontinuierliche Überwachung und algorithmische Auswahl sind Teil des BosAlgo-Projekts in Entwicklung. Buchungen erfolgen derzeit über unser Partnernetzwerk.",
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
    "¿BosAlgo ya supervisa toda la red?",
    "No. El seguimiento continuo y la selección algorítmica forman parte del proyecto BosAlgo en desarrollo. Las reservas actuales se realizan mediante nuestra red de socios.",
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
    "BosAlgo monitora già tutta la rete?",
    "No. Il monitoraggio continuo e la selezione algoritmica fanno parte del progetto BosAlgo in sviluppo. Le prenotazioni attuali si basano sulla rete dei partner.",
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
    "O BosAlgo já monitora toda a rede?",
    "Não. O monitoramento contínuo e a seleção algorítmica fazem parte do projeto BosAlgo em desenvolvimento. As reservas atuais dependem da rede de parceiros.",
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
    "BosAlgo уже отслеживает всю сеть?",
    "Нет. Непрерывный мониторинг и алгоритмический отбор входят в разрабатываемый проект BosAlgo. Текущие бронирования выполняются через партнёрскую сеть.",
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
    "هل يراقب BosAlgo الشبكة كلها الآن؟",
    "لا. المراقبة المستمرة والاختيار الخوارزمي جزء من مشروع BosAlgo قيد التطوير. تعتمد الحجوزات الحالية على شبكة شركائنا.",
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
    "BosAlgo 已在监测整个网络吗？",
    "尚未。持续监测及算法筛选属于正在开发的 BosAlgo 项目。目前的预订依托合作伙伴网络。",
    "网络数据来源"
  ]
};
const engine:Record<TravelLocale,string[]> = {
  "fr": [
    "Les prix bougent. Notre ambition : les intercepter.",
    "BosAlgo est notre projet de moteur tarifaire : analyser en continu les prix et les disponibilités du réseau, repérer les opportunités, puis valider le tarif choisi avant la réservation.",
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
    "Le projet BosAlgo vise une analyse 24/7 des flux de disponibilité et de prix, avec normalisation des offres, détection des variations et contrôle au moment de réserver. Ce moteur propriétaire n’est pas encore en service.",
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
    "BosAlgo is our pricing engine project: continuously analyse network rates and availability, identify opportunities and validate the selected rate before booking.",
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
    "BosAlgo aims to analyse availability and pricing streams 24/7, normalise offers, detect changes and recheck rates at booking. This proprietary engine is not yet operational.",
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
    "BosAlgo, ağdaki fiyat ve müsaitliği sürekli analiz etmeyi, fırsatları belirlemeyi ve seçilen fiyatı rezervasyon öncesinde doğrulamayı amaçlayan projemizdir.",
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
    "BosAlgo projesi 7/24 fiyat ve müsaitlik analizi, teklif eşleştirme, değişim tespiti ve rezervasyon öncesi kontrolü hedefler. Bu özel motor henüz devrede değildir.",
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
    "BosAlgo ist unser Projekt für kontinuierliche Analyse von Preisen und Verfügbarkeit, Erkennung von Chancen und Tarifprüfung vor der Buchung.",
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
    "BosAlgo soll Preis- und Verfügbarkeitsdaten rund um die Uhr analysieren, Angebote abgleichen und Tarife vor Buchung prüfen. Die eigene Engine ist noch nicht in Betrieb.",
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
    "BosAlgo es nuestro proyecto de motor de precios para analizar continuamente tarifas y disponibilidad, detectar oportunidades y validar la tarifa elegida antes de reservar.",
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
    "BosAlgo aspira a analizar precios y disponibilidad 24/7, normalizar ofertas, detectar cambios y verificar tarifas antes de reservar. El motor propio aún no está operativo.",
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
    "BosAlgo è il nostro progetto di motore tariffario per analizzare continuamente prezzi e disponibilità, individuare opportunità e convalidare la tariffa prima della prenotazione.",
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
    "BosAlgo mira ad analizzare prezzi e disponibilità 24/7, normalizzare offerte, rilevare cambiamenti e verificare le tariffe prima di prenotare. Il motore proprietario non è ancora operativo.",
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
    "BosAlgo é nosso projeto de motor tarifário para analisar continuamente preços e disponibilidade, identificar oportunidades e validar a tarifa antes da reserva.",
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
    "BosAlgo busca analisar preços e disponibilidade 24/7, normalizar ofertas, detectar mudanças e verificar tarifas antes da reserva. O motor próprio ainda não está em operação.",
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
    "BosAlgo — проект системы непрерывного анализа цен и наличия, поиска выгодных предложений и проверки выбранного тарифа перед бронированием.",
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
    "BosAlgo нацелен на круглосуточный анализ цен и наличия, сопоставление предложений, обнаружение изменений и проверку тарифов. Собственная система ещё не запущена.",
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
    "BosAlgo مشروع محرك تسعير لتحليل الأسعار والتوافر باستمرار، واكتشاف الفرص والتحقق من السعر المختار قبل الحجز.",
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
    "يهدف BosAlgo إلى تحليل الأسعار والتوافر على مدار الساعة، ومطابقة العروض واكتشاف التغيرات والتحقق من الأسعار. المحرك الخاص بنا لم يدخل الخدمة بعد.",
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
    "BosAlgo 是我们的定价引擎项目，旨在持续分析网络价格与库存、发现优惠机会，并在预订前核实所选价格。",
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
    "BosAlgo 旨在全天候分析价格与库存、匹配报价、发现变化并在预订前核价。自研引擎尚未投入运行。",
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
    "BosAlgo™ est la suite technologique que Bosphoras développe pour détecter, comparer, sélectionner et verrouiller les tarifs de voyage. Quatre modules spécialisés, une architecture commune.",
    "Détection tarifaire dynamique",
    "Analyser les flux de prix et de disponibilité, détecter les fluctuations et repérer les anomalies tarifaires.",
    "Analyse multicritère",
    "Normaliser les données et comparer les offres à conditions équivalentes : prix total, chambre, taxes et annulation.",
    "Optimisation algorithmique",
    "Évaluer les offres par scoring multicritère et hiérarchiser les opportunités selon leur pertinence tarifaire.",
    "Validation tarifaire en temps réel",
    "Revérifier le tarif et la disponibilité auprès du fournisseur ; maintenir temporairement les prix éligibles lorsque la pré-réservation le permet.",
    "Une architecture conçue par Bosphoras, en développement"
  ],
  "en": [
    "Four technologies. One pricing intelligence.",
    "BosAlgo™ is the technology suite Bosphoras is developing to detect, compare, surface and lock travel rates. Four specialised modules, one shared architecture.",
    "Dynamic rate detection",
    "Analyse price and availability streams, detect fluctuations and identify pricing anomalies.",
    "Multi-criteria analysis",
    "Normalise data and compare like-for-like offers by total price, room type, taxes and cancellation terms.",
    "Algorithmic optimisation",
    "Evaluate offers using multi-criteria scoring and rank opportunities by pricing relevance.",
    "Real-time rate validation",
    "Recheck rates and availability with the supplier; temporarily hold eligible rates where prebooking supports it.",
    "An architecture designed by Bosphoras, in development"
  ],
  "tr": [
    "Dört teknoloji. Tek fiyat zekâsı.",
    "BosAlgo™, Bosphoras'ın seyahat fiyatlarını tespit etmek, karşılaştırmak, öne çıkarmak ve sabitlemek için geliştirdiği teknoloji paketidir. Dört özel modül, tek mimari.",
    "Dinamik fiyat tespiti",
    "Fiyat ve müsaitlik akışlarını analiz etmek, dalgalanmaları ve fiyat anomalilerini tespit etmek.",
    "Çok kriterli analiz",
    "Verileri normalize etmek ve eşdeğer teklifleri toplam fiyat, oda, vergi ve iptal koşullarına göre karşılaştırmak.",
    "Algoritmik optimizasyon",
    "Teklifleri çok kriterli puanlama ile değerlendirmek ve fiyat avantajına göre sıralamak.",
    "Anlık fiyat doğrulama",
    "Fiyatı ve müsaitliği sağlayıcıyla yeniden doğrulamak; ön rezervasyon izin verdiğinde uygun fiyatları geçici olarak sabitlemek.",
    "Bosphoras tarafından tasarlanan, geliştirme aşamasındaki mimari"
  ],
  "de": [
    "Vier Technologien. Eine Preisintelligenz.",
    "BosAlgo™ ist die Technologiesuite, die Bosphoras zur Erkennung, zum Vergleich, zur Auswahl und zur Sicherung von Reisepreisen entwickelt. Vier spezialisierte Module, eine Architektur.",
    "Dynamische Tariferkennung",
    "Preis- und Verfügbarkeitsdaten analysieren, Schwankungen und Preisanomalien erkennen.",
    "Multikriterielle Analyse",
    "Daten normalisieren und gleichwertige Angebote nach Gesamtpreis, Zimmer, Steuern und Stornobedingungen vergleichen.",
    "Algorithmische Optimierung",
    "Angebote anhand mehrerer Kriterien bewerten und nach Preisrelevanz einordnen.",
    "Tarifprüfung in Echtzeit",
    "Tarif und Verfügbarkeit beim Anbieter erneut prüfen; geeignete Tarife vorübergehend halten, sofern die Vorbuchung dies erlaubt.",
    "Von Bosphoras konzipierte Architektur in Entwicklung"
  ],
  "es": [
    "Cuatro tecnologías. Una inteligencia de precios.",
    "BosAlgo™ es la suite tecnológica que Bosphoras desarrolla para detectar, comparar, destacar y retener tarifas de viaje. Cuatro módulos especializados, una arquitectura.",
    "Detección dinámica de tarifas",
    "Analizar flujos de precios y disponibilidad, detectar fluctuaciones e identificar anomalías tarifarias.",
    "Análisis multicriterio",
    "Normalizar datos y comparar ofertas equivalentes por precio total, habitación, impuestos y cancelación.",
    "Optimización algorítmica",
    "Evaluar ofertas mediante puntuación multicriterio y ordenar las oportunidades según su relevancia tarifaria.",
    "Validación tarifaria en tiempo real",
    "Volver a verificar tarifa y disponibilidad con el proveedor; retener temporalmente las tarifas elegibles cuando la prereserva lo permita.",
    "Arquitectura diseñada por Bosphoras, en desarrollo"
  ],
  "it": [
    "Quattro tecnologie. Un’unica intelligenza tariffaria.",
    "BosAlgo™ è la suite tecnologica che Bosphoras sta sviluppando per rilevare, confrontare, selezionare e bloccare le tariffe. Quattro moduli specializzati, un’unica architettura.",
    "Rilevamento dinamico delle tariffe",
    "Analizzare i flussi di prezzi e disponibilità, rilevare le variazioni e individuare anomalie tariffarie.",
    "Analisi multicriterio",
    "Normalizzare i dati e confrontare offerte equivalenti per prezzo totale, camera, imposte e cancellazione.",
    "Ottimizzazione algoritmica",
    "Valutare le offerte tramite scoring multicriterio e ordinare le opportunità per rilevanza tariffaria.",
    "Convalida tariffaria in tempo reale",
    "Verificare nuovamente tariffa e disponibilità presso il fornitore; mantenere temporaneamente le tariffe idonee quando la pre-prenotazione lo consente.",
    "Architettura progettata da Bosphoras, in sviluppo"
  ],
  "pt": [
    "Quatro tecnologias. Uma inteligência de preços.",
    "BosAlgo™ é a suíte tecnológica que a Bosphoras está desenvolvendo para detectar, comparar, destacar e bloquear tarifas. Quatro módulos especializados, uma arquitetura.",
    "Deteção dinâmica de tarifas",
    "Analisar fluxos de preços e disponibilidade, detetar flutuações e identificar anomalias tarifárias.",
    "Análise multicritério",
    "Normalizar dados e comparar ofertas equivalentes por preço total, quarto, impostos e cancelamento.",
    "Otimização algorítmica",
    "Avaliar ofertas por pontuação multicritério e ordenar oportunidades pela relevância tarifária.",
    "Validação tarifária em tempo real",
    "Verificar novamente a tarifa e disponibilidade com o fornecedor; manter temporariamente tarifas elegíveis quando a pré-reserva permitir.",
    "Arquitetura projetada pela Bosphoras, em desenvolvimento"
  ],
  "ru": [
    "Четыре технологии. Единая система анализа цен.",
    "BosAlgo™ — технологический комплекс, который Bosphoras разрабатывает для обнаружения, сравнения, отбора и фиксации тарифов. Четыре специализированных модуля, единая архитектура.",
    "Динамическое выявление тарифов",
    "Анализировать потоки цен и наличия, выявлять колебания и ценовые аномалии.",
    "Многокритериальный анализ",
    "Нормализовать данные и сопоставлять предложения по полной стоимости, типу номера, налогам и условиям отмены.",
    "Алгоритмическая оптимизация",
    "Оценивать предложения по нескольким критериям и ранжировать их по ценовой привлекательности.",
    "Проверка тарифа в реальном времени",
    "Повторно проверять цену и наличие у поставщика; временно удерживать подходящие тарифы, если это допускает предварительное бронирование.",
    "Архитектура Bosphoras, находящаяся в разработке"
  ],
  "ar": [
    "أربع تقنيات. منظومة ذكية واحدة للتسعير.",
    "BosAlgo™ منظومة تقنية تطورها Bosphoras لاكتشاف أسعار السفر ومقارنتها وإبرازها وتثبيتها. أربع وحدات متخصصة وبنية مشتركة.",
    "رصد ديناميكي للأسعار",
    "تحليل تدفقات الأسعار والتوافر ورصد التقلبات واكتشاف الحالات السعرية الشاذة.",
    "تحليل متعدد المعايير",
    "توحيد البيانات ومقارنة العروض المتكافئة وفق السعر الإجمالي والغرفة والضرائب وشروط الإلغاء.",
    "تحسين خوارزمي",
    "تقييم العروض وفق معايير متعددة وترتيب الفرص حسب ملاءمة أسعارها.",
    "التحقق الفوري من الأسعار",
    "إعادة التحقق من السعر والتوافر لدى المورد وتثبيت الأسعار المؤهلة مؤقتًا إذا أتاح الحجز المسبق ذلك.",
    "بنية من تصميم Bosphoras قيد التطوير"
  ],
  "zh": [
    "四项技术，一套智能定价体系。",
    "BosAlgo™ 是 Bosphoras 正在开发的技术套件，用于发现、比较、筛选和锁定旅行价格。四个专业模块，共享一套架构。",
    "动态价格检测",
    "分析价格和库存数据流，识别价格波动及异常。",
    "多维度评估",
    "标准化数据，按总价、房型、税费和取消条款比较同等条件的报价。",
    "算法优化",
    "通过多指标评分评估报价，并按价格相关性对机会进行排序。",
    "实时价格核验",
    "向供应商重新核实价格和库存；在预订前核价机制支持时，暂时保留符合条件的价格。",
    "由 Bosphoras 设计、正在开发的技术架构"
  ]
};
const moreFaq:Record<TravelLocale,string[]> = {
  "fr": [
    "BosAlgo™ est-il disponible pour les vols ?",
    "Les vols font partie des prochaines extensions prévues. Leur ouverture dépendra des tests et de la validation technique ; aucune date n’est annoncée.",
    "Que compare BosAlgo Compare™ ?",
    "Les offres à conditions équivalentes : dates, occupation, type de chambre, taxes, prestations et annulation.",
    "BosAlgo garantit-il toujours le prix le plus bas ?",
    "Non. Les tarifs et disponibilités évoluent. L’objectif est de repérer les offres compétitives, sans garantie du prix le plus bas sur tout le marché.",
    "Que se passe-t-il si le prix change avant la réservation ?",
    "Le nouveau montant doit être présenté et accepté avant confirmation. Une fois la réservation confirmée, le tarif convenu s’applique selon les conditions acceptées.",
    "Bosphoras BosAlgo™ est-il une technologie Bosphoras ?",
    "Oui, BosAlgo est le nom de notre architecture technologique en développement, composée de quatre modules et conçue autour des données de nos partenaires.",
    "Notre priorité : les hébergements",
    "Extension aux vols prévue"
  ],
  "en": [
    "Is BosAlgo™ available for flights?",
    "Flights are among the planned extensions. Availability will depend on testing and technical validation; no release date has been announced.",
    "What does BosAlgo Compare™ evaluate?",
    "Equivalent offers: dates, occupancy, room type, taxes, inclusions and cancellation terms.",
    "Does BosAlgo always guarantee the lowest price?",
    "No. Rates and availability change. The aim is to identify competitive offers without guaranteeing the lowest rate across the entire market.",
    "What happens if a rate changes before booking?",
    "The updated price must be shown and accepted before confirmation. Once confirmed, the agreed rate applies under the accepted booking terms.",
    "Is Bosphoras BosAlgo™ a Bosphoras technology?",
    "Yes. BosAlgo is the name of our four-module technology architecture in development, designed around partner data.",
    "Our first focus: stays",
    "Flights planned"
  ],
  "tr": [
    "BosAlgo™ uçuşlar için kullanılabilir mi?",
    "Uçuşlar planlanan sonraki genişlemeler arasındadır. Açılış test ve teknik doğrulamaya bağlıdır; tarih açıklanmamıştır.",
    "BosAlgo Compare™ neyi karşılaştırır?",
    "Eşdeğer teklifler: tarihler, kişi sayısı, oda tipi, vergiler, hizmetler ve iptal koşulları.",
    "BosAlgo her zaman en düşük fiyatı garanti eder mi?",
    "Hayır. Fiyat ve müsaitlik değişir. Hedef rekabetçi teklifleri belirlemektir, tüm piyasadaki en düşük fiyat garanti edilmez.",
    "Rezervasyon öncesi fiyat değişirse ne olur?",
    "Güncel fiyat onaydan önce gösterilmeli ve kabul edilmelidir. Onaydan sonra kabul edilen koşullara göre anlaşılmış fiyat uygulanır.",
    "BosAlgo™ Bosphoras teknolojisi mi?",
    "Evet. BosAlgo, iş ortağı verileri etrafında tasarlanan, geliştirme aşamasındaki dört modüllü mimarimizin adıdır.",
    "İlk önceliğimiz: konaklama",
    "Uçuşlar planlanıyor"
  ],
  "de": [
    "Ist BosAlgo™ für Flüge verfügbar?",
    "Flüge sind als Erweiterung geplant. Die Freigabe hängt von Tests und technischer Validierung ab; ein Termin wurde nicht angekündigt.",
    "Was vergleicht BosAlgo Compare™?",
    "Gleichwertige Angebote: Daten, Belegung, Zimmerart, Steuern, Leistungen und Stornobedingungen.",
    "Garantiert BosAlgo immer den niedrigsten Preis?",
    "Nein. Preise und Verfügbarkeit ändern sich. Ziel sind attraktive Angebote, keine Garantie für den niedrigsten Marktpreis.",
    "Was passiert bei einer Preisänderung vor der Buchung?",
    "Der aktualisierte Preis muss vor der Bestätigung angezeigt und akzeptiert werden. Danach gilt der vereinbarte Preis nach den akzeptierten Bedingungen.",
    "Ist BosAlgo™ eine Bosphoras-Technologie?",
    "Ja. BosAlgo bezeichnet unsere in Entwicklung befindliche Vier-Modul-Architektur auf Basis von Partnerdaten.",
    "Erster Schwerpunkt: Unterkünfte",
    "Flüge geplant"
  ],
  "es": [
    "¿Está BosAlgo™ disponible para vuelos?",
    "Los vuelos forman parte de las ampliaciones previstas. Su lanzamiento depende de pruebas y validación técnica; no se ha anunciado fecha.",
    "¿Qué compara BosAlgo Compare™?",
    "Ofertas equivalentes: fechas, ocupación, habitación, impuestos, servicios y cancelación.",
    "¿BosAlgo garantiza siempre el precio más bajo?",
    "No. Precios y disponibilidad cambian. El objetivo es identificar ofertas competitivas, sin garantizar el menor precio de todo el mercado.",
    "¿Qué pasa si cambia el precio antes de reservar?",
    "El nuevo precio debe mostrarse y aceptarse antes de confirmar. Después se aplica el precio acordado según las condiciones aceptadas.",
    "¿BosAlgo™ es tecnología de Bosphoras?",
    "Sí. BosAlgo es el nombre de nuestra arquitectura de cuatro módulos en desarrollo, diseñada en torno a datos de socios.",
    "Primera prioridad: alojamientos",
    "Vuelos previstos"
  ],
  "it": [
    "BosAlgo™ è disponibile per i voli?",
    "I voli sono tra le estensioni previste. L’apertura dipende dai test e dalla validazione tecnica; non è stata annunciata una data.",
    "Cosa confronta BosAlgo Compare™?",
    "Offerte equivalenti: date, occupazione, camera, imposte, servizi e cancellazione.",
    "BosAlgo garantisce sempre il prezzo più basso?",
    "No. Prezzi e disponibilità cambiano. L’obiettivo è trovare offerte competitive senza garantire il prezzo minimo dell’intero mercato.",
    "Cosa succede se il prezzo cambia prima della prenotazione?",
    "Il nuovo prezzo deve essere mostrato e accettato prima della conferma. Poi si applica il prezzo concordato secondo le condizioni accettate.",
    "BosAlgo™ è una tecnologia Bosphoras?",
    "Sì. BosAlgo è il nome della nostra architettura a quattro moduli in sviluppo, basata sui dati dei partner.",
    "Prima priorità: soggiorni",
    "Voli previsti"
  ],
  "pt": [
    "O BosAlgo™ está disponível para voos?",
    "Voos estão entre as extensões previstas. A abertura depende de testes e validação técnica; nenhuma data foi anunciada.",
    "O que o BosAlgo Compare™ compara?",
    "Ofertas equivalentes: datas, ocupação, quarto, impostos, serviços e condições de cancelamento.",
    "O BosAlgo garante sempre o menor preço?",
    "Não. Preços e disponibilidade mudam. O objetivo é identificar ofertas competitivas, sem garantir o menor preço de todo o mercado.",
    "O que acontece se o preço mudar antes da reserva?",
    "O novo preço deve ser mostrado e aceito antes da confirmação. Depois, vale o preço acordado conforme as condições aceitas.",
    "O BosAlgo™ é uma tecnologia Bosphoras?",
    "Sim. BosAlgo é o nome da nossa arquitetura de quatro módulos em desenvolvimento, baseada em dados dos parceiros.",
    "Primeira prioridade: hospedagem",
    "Voos previstos"
  ],
  "ru": [
    "Доступен ли BosAlgo™ для авиабилетов?",
    "Авиабилеты входят в планы расширения. Запуск зависит от тестирования и технической проверки; дата не объявлена.",
    "Что сравнивает BosAlgo Compare™?",
    "Сопоставимые предложения: даты, размещение, тип номера, налоги, услуги и условия отмены.",
    "BosAlgo всегда гарантирует самую низкую цену?",
    "Нет. Цены и наличие меняются. Цель — находить выгодные предложения, а не гарантировать минимум на всём рынке.",
    "Что происходит при изменении цены до бронирования?",
    "Новую цену необходимо показать и принять до подтверждения. Затем действует согласованная цена на принятых условиях.",
    "BosAlgo™ — технология Bosphoras?",
    "Да. BosAlgo — название нашей разрабатываемой четырёхмодульной архитектуры на основе партнёрских данных.",
    "Первый приоритет: проживание",
    "Авиабилеты в планах"
  ],
  "ar": [
    "هل BosAlgo™ متاح للرحلات الجوية؟",
    "الرحلات الجوية ضمن التوسعات المخطط لها. يعتمد الإطلاق على الاختبارات والتحقق التقني، ولم يعلن موعد.",
    "ماذا يقارن BosAlgo Compare™؟",
    "العروض المتكافئة: التواريخ والإشغال ونوع الغرفة والضرائب والخدمات وشروط الإلغاء.",
    "هل يضمن BosAlgo دائماً أقل سعر؟",
    "لا. تتغير الأسعار والتوافر. الهدف تحديد عروض تنافسية دون ضمان أقل سعر في السوق بأكمله.",
    "ماذا يحدث إذا تغير السعر قبل الحجز؟",
    "يجب عرض السعر الجديد وقبوله قبل التأكيد. ثم يسري السعر المتفق عليه وفق الشروط المقبولة.",
    "هل BosAlgo™ تقنية Bosphoras؟",
    "نعم. BosAlgo اسم بنيتنا التقنية ذات الوحدات الأربع قيد التطوير والمصممة حول بيانات الشركاء.",
    "الأولوية الأولى: الإقامة",
    "الرحلات الجوية مخطط لها"
  ],
  "zh": [
    "BosAlgo™ 支持航班吗？",
    "航班属于规划中的扩展功能。上线取决于测试和技术验证，目前尚未公布日期。",
    "BosAlgo Compare™ 比较什么？",
    "同等条件的报价：日期、入住人数、房型、税费、服务和取消条款。",
    "BosAlgo 总能保证最低价吗？",
    "不能。价格和库存不断变化。目标是识别有竞争力的报价，并非保证全市场最低价。",
    "预订前价格变化怎么办？",
    "确认前必须展示新价格并取得旅客同意。确认后按已接受的条款执行约定价格。",
    "BosAlgo™ 是 Bosphoras 的技术吗？",
    "是的。BosAlgo 是我们正在开发的四模块技术架构的名称，围绕合作伙伴数据设计。",
    "首要方向：住宿",
    "航班功能规划中"
  ]
};
const refined:Record<TravelLocale,string[]> = {
  "fr": [
    "Compagnies aériennes du réseau partenaire",
    "BosAlgo™ est une architecture algorithmique dédiée à l’intelligence tarifaire dans l’industrie mondiale du voyage. Fondée sur des principes d’analyse multidimensionnelle, de normalisation des flux et de détection des fluctuations, elle vise à identifier les opportunités tarifaires les plus compétitives.",
    "Une architecture à quatre modules : traitement de données multisources, analyse de la volatilité tarifaire, scoring algorithmique et validation du tarif auprès du fournisseur. Un objectif : le meilleur tarif au bon moment.",
    "Architecture technologique Bosphoras",
    "BosAlgo™ désigne notre architecture tarifaire à quatre modules, conçue par Bosphoras."
  ],
  "en": [
    "Airlines in the partner network",
    "BosAlgo™ is an algorithmic architecture dedicated to pricing intelligence across the global travel industry. Based on multidimensional analysis, data normalisation and rate fluctuation detection, it aims to identify the most competitive booking opportunities.",
    "A four-module architecture: multi-source data processing, rate volatility analysis, algorithmic scoring and supplier rate validation. One objective: the right rate at the right moment.",
    "Bosphoras technology architecture",
    "BosAlgo™ is our four-module pricing architecture, designed by Bosphoras."
  ],
  "tr": [
    "İş ortağı ağındaki havayolları",
    "BosAlgo™, küresel seyahat sektöründe fiyat zekâsına yönelik algoritmik bir mimaridir. Çok boyutlu analiz, veri normalizasyonu ve fiyat dalgalanmalarının tespiti ilkelerine dayanarak en rekabetçi rezervasyon fırsatlarını belirlemeyi amaçlar.",
    "Dört modüllü mimari: çok kaynaklı veri işleme, fiyat oynaklığı analizi, algoritmik puanlama ve sağlayıcı fiyat doğrulaması. Tek hedef: doğru zamanda doğru fiyat.",
    "Bosphoras teknoloji mimarisi",
    "BosAlgo™, Bosphoras tarafından tasarlanan dört modüllü fiyat mimarimizin adıdır."
  ],
  "de": [
    "Fluggesellschaften im Partnernetzwerk",
    "BosAlgo™ ist eine algorithmische Architektur für Preisintelligenz in der globalen Reisebranche. Auf Basis multidimensionaler Analyse, Datennormalisierung und Erkennung von Preisschwankungen sollen besonders attraktive Buchungsmöglichkeiten identifiziert werden.",
    "Vier Module: Verarbeitung von Daten aus mehreren Quellen, Analyse der Preisvolatilität, algorithmisches Scoring und Tarifprüfung beim Anbieter. Ein Ziel: der richtige Tarif zum richtigen Zeitpunkt.",
    "Bosphoras-Technologiearchitektur",
    "BosAlgo™ bezeichnet unsere von Bosphoras konzipierte Preisarchitektur mit vier Modulen."
  ],
  "es": [
    "Aerolíneas en la red de socios",
    "BosAlgo™ es una arquitectura algorítmica dedicada a la inteligencia tarifaria en la industria mundial del viaje. Basada en el análisis multidimensional, la normalización de datos y la detección de fluctuaciones, busca identificar las oportunidades de reserva más competitivas.",
    "Cuatro módulos: procesamiento de datos de múltiples fuentes, análisis de volatilidad, puntuación algorítmica y validación con el proveedor. Un objetivo: la tarifa adecuada en el momento oportuno.",
    "Arquitectura tecnológica Bosphoras",
    "BosAlgo™ es nuestra arquitectura de precios de cuatro módulos, diseñada por Bosphoras."
  ],
  "it": [
    "Compagnie aeree nella rete dei partner",
    "BosAlgo™ è un’architettura algoritmica dedicata all’intelligenza tariffaria nell’industria globale dei viaggi. Basata su analisi multidimensionale, normalizzazione dei dati e rilevamento delle variazioni, mira a individuare le opportunità di prenotazione più competitive.",
    "Quattro moduli: elaborazione di dati da più fonti, analisi della volatilità tariffaria, scoring algoritmico e convalida presso il fornitore. Un obiettivo: la tariffa giusta al momento giusto.",
    "Architettura tecnologica Bosphoras",
    "BosAlgo™ è la nostra architettura tariffaria a quattro moduli, progettata da Bosphoras."
  ],
  "pt": [
    "Companhias aéreas na rede de parceiros",
    "BosAlgo™ é uma arquitetura algorítmica dedicada à inteligência tarifária na indústria global de viagens. Baseada em análise multidimensional, normalização de dados e deteção de flutuações, visa identificar as oportunidades de reserva mais competitivas.",
    "Quatro módulos: processamento de dados de múltiplas fontes, análise da volatilidade tarifária, pontuação algorítmica e validação com o fornecedor. Um objetivo: a tarifa certa no momento certo.",
    "Arquitetura tecnológica Bosphoras",
    "BosAlgo™ é nossa arquitetura de preços de quatro módulos, projetada pela Bosphoras."
  ],
  "ru": [
    "Авиакомпании в партнёрской сети",
    "BosAlgo™ — алгоритмическая архитектура для интеллектуального анализа тарифов в мировой индустрии путешествий. В её основе — принципы многомерного анализа, нормализации данных и выявления ценовых колебаний с целью поиска наиболее конкурентных предложений.",
    "Четыре модуля: обработка данных из разных источников, анализ волатильности тарифов, алгоритмический скоринг и проверка цены у поставщика. Одна цель: подходящий тариф в нужный момент.",
    "Технологическая архитектура Bosphoras",
    "BosAlgo™ — наша четырёхмодульная архитектура ценообразования, разработанная Bosphoras."
  ],
  "ar": [
    "شركات طيران ضمن شبكة الشركاء",
    "BosAlgo™ بنية خوارزمية مخصصة لذكاء التسعير في قطاع السفر العالمي. تستند إلى مبادئ التحليل متعدد الأبعاد وتوحيد البيانات ورصد تقلبات الأسعار بهدف تحديد فرص الحجز الأكثر تنافسية.",
    "أربع وحدات: معالجة البيانات متعددة المصادر، وتحليل تقلبات الأسعار، والتقييم الخوارزمي، والتحقق من السعر لدى المورد. هدف واحد: السعر المناسب في الوقت المناسب.",
    "البنية التقنية لـ Bosphoras",
    "BosAlgo™ اسم بنيتنا للتسعير ذات الوحدات الأربع التي صممتها Bosphoras."
  ],
  "zh": [
    "合作伙伴网络中的航空公司",
    "BosAlgo™ 是面向全球旅游行业的智能定价算法架构。基于多维分析、数据标准化及价格波动检测原理，旨在识别更具竞争力的预订机会。",
    "四模块架构：多源数据处理、价格波动分析、算法评分以及供应商价格核验。一个目标：在合适的时机找到合适的价格。",
    "Bosphoras 技术架构",
    "BosAlgo™ 是 Bosphoras 设计的四模块定价架构。"
  ]
};
const metricLabels:Record<TravelLocale,string[]> = {
  "fr": [
    "Hébergements",
    "Pays couverts",
    "Compagnies aériennes",
    "Objectif de surveillance continue",
    "Illustration",
    "Couverture du réseau de réservation",
    "Fonctionnalité en préparation"
  ],
  "en": [
    "Properties",
    "Countries covered",
    "Airlines",
    "Continuous monitoring target",
    "Illustration",
    "Booking network coverage",
    "Planned capability"
  ],
  "tr": [
    "Konaklama tesisi",
    "Kapsanan ülke",
    "Havayolu",
    "Kesintisiz izleme hedefi",
    "Örnek gösterim",
    "Rezervasyon ağı kapsamı",
    "Planlanan özellik"
  ],
  "de": [
    "Unterkünfte",
    "Abgedeckte Länder",
    "Fluggesellschaften",
    "Ziel: kontinuierliche Überwachung",
    "Illustration",
    "Reichweite des Buchungsnetzwerks",
    "Geplante Funktion"
  ],
  "es": [
    "Alojamientos",
    "Países cubiertos",
    "Aerolíneas",
    "Objetivo de seguimiento continuo",
    "Ilustración",
    "Cobertura de la red de reservas",
    "Función prevista"
  ],
  "it": [
    "Strutture ricettive",
    "Paesi coperti",
    "Compagnie aeree",
    "Obiettivo di monitoraggio continuo",
    "Illustrazione",
    "Copertura della rete di prenotazione",
    "Funzione prevista"
  ],
  "pt": [
    "Hospedagens",
    "Países cobertos",
    "Companhias aéreas",
    "Meta de monitoramento contínuo",
    "Ilustração",
    "Cobertura da rede de reservas",
    "Recurso planejado"
  ],
  "ru": [
    "Объекты размещения",
    "Страны охвата",
    "Авиакомпании",
    "Цель: непрерывный мониторинг",
    "Иллюстрация",
    "Охват сети бронирования",
    "Планируемая функция"
  ],
  "ar": [
    "أماكن إقامة",
    "دول مشمولة",
    "شركات طيران",
    "هدف المراقبة المستمرة",
    "رسم توضيحي",
    "تغطية شبكة الحجز",
    "ميزة مخطط لها"
  ],
  "zh": [
    "住宿",
    "覆盖国家",
    "航空公司",
    "持续监测目标",
    "示意图",
    "预订网络覆盖范围",
    "规划中的功能"
  ]
};
export const smartRateLabel = (locale: TravelLocale) => copy[locale][0];
export function smartRateMetadata(locale:TravelLocale): Metadata {
 const t=copy[locale], origin='https://www.bosphoras.com';
 const canonical=origin+travelHref(locale,'bosalgo');
 const title='Bosphoras BosAlgo™ | '+t[0];
 return {title,description:refined[locale][1],alternates:{canonical,languages:Object.fromEntries(travelLanguageInfo.map(l=>[l.hreflang,origin+travelHref(l.code,'bosalgo')]))},openGraph:{title,description:refined[locale][1],url:canonical,type:'website'},robots:{index:true,follow:true}};
}
export function SmartRatePage({locale}:{locale:TravelLocale}){
 const t=copy[locale], e=extra[locale], v=engine[locale], m=suite[locale], q=moreFaq[locale], r=refined[locale], k=metricLabels[locale];
 const stages=[{name:'Detect',Icon:Radar,title:m[2],desc:travelBrandCopy[locale][10]},{name:'Compare',Icon:Scale,title:m[4],desc:travelBrandCopy[locale][11]},{name:'Surface',Icon:Layers3,title:m[6],desc:travelBrandCopy[locale][12]},{name:'Lock',Icon:LockKeyhole,title:m[8],desc:travelBrandCopy[locale][13]}];
 const faq=[[v[24],v[25]],[e[11],e[12]],[q[0],q[1]],[q[2],q[3]],[q[4],q[5]],[q[6],q[7]],[q[8],r[4]]];
 const href=bookingCollectionPath(locale)+'?service=hotels';
 return <div lang={travelText(locale).hreflang} dir={locale==='ar'?'rtl':'ltr'} className="min-h-screen bg-white text-[#203b4d]">
 <BosphorasTravelGuideHeader locale={locale} slug="bosalgo" allowedLanguages={travelLanguageInfo.map(l=>l.code)}/>
 <main>
  <section className="relative overflow-hidden bg-[#0b1421] text-white">
   <div aria-hidden="true" className={styles.grid}/><div aria-hidden="true" className={styles.scan}><div className={styles.beam}/>{[18,42,66,83].map((y,i)=><div key={y} className={styles.trace} style={{'--y':y+'%','--delay':(-i*1.7)+'s'} as React.CSSProperties}/>)}{Array.from({length:18},(_,i)=><div key={i} className={styles.node} style={{'--x':((i*29+13)%96)+'%','--y':((i*17+8)%90)+'%','--delay':(-i*.37)+'s'} as React.CSSProperties}/>)}</div>
   <div className="container-editorial relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-2">
    <div>
     <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#ff91ba]/30 px-4 py-2 text-xs font-semibold tracking-widest text-[#ff91ba]"><Cpu size={16}/> INTELLIGENT TRAVEL PRICING TECHNOLOGY</div>
     <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Bosphoras <span className="text-[#ff91ba]">BosAlgo™</span></h1>
     <h2 className="mt-7 text-2xl font-semibold sm:text-4xl">{travelBrandCopy[locale][7]}</h2>
     <p className="mt-4 max-w-xl text-base leading-8 text-slate-300">{travelBrandCopy[locale][8]}</p>
     <div className="mt-5 flex flex-wrap gap-2 text-xs"><span className="rounded-full border border-slate-500 px-3 py-1.5">{q[10]}</span><span className="rounded-full border border-[#ff91ba]/40 px-3 py-1.5 text-[#ff91ba]">{q[11]}</span></div><p className="mt-5 text-xl font-semibold">Data. Intelligence. Precision.</p><p className="mt-2 text-sm text-slate-300">Travel smarter. Pay less.</p>
     <Link href={href} className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#BF0D51] px-6 font-semibold text-white hover:bg-[#a30942]">{t[13]}<ArrowRight size={18}/></Link>
    </div>
    <figure className="rounded-3xl border border-slate-600 bg-[#101e30] p-5 shadow-2xl sm:p-7" dir="ltr">
     <div className="flex flex-wrap items-center justify-between gap-2"><span className="flex items-center gap-2 text-xs font-semibold tracking-widest text-slate-300"><Activity size={16} className="text-[#ff91ba]"/> BOSALGO / ENGINE</span><span className="rounded-full border border-[#ff91ba]/50 px-3 py-1 text-xs text-[#ff91ba]">DEMO</span></div>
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
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
     {[{value:'2.9M+',label:k[0],Icon:BedDouble},{value:'190',label:k[1],Icon:Globe2},{value:'600+',label:k[2],Icon:Plane},{value:'4',label:locale==='fr'?'Modules technologiques':locale==='en'?'Technology modules':locale==='de'?'Technologiemodule':locale==='tr'?'Teknoloji modülü':locale==='es'?'Módulos tecnológicos':locale==='it'?'Moduli tecnologici':locale==='pt'?'Módulos tecnológicos':locale==='ru'?'Технологических модуля':locale==='ar'?'وحدات تقنية':'技术模块',Icon:Cpu}].map(({value,label,Icon})=><div key={value} className="rounded-2xl border border-slate-200 bg-white p-6"><Icon size={24} className="text-[#BF0D51]"/><p className="mt-4 text-4xl font-bold tracking-tight">{value}</p><p className="mt-2 text-sm text-slate-600">{label}</p>{value!=='4'&&<p className="mt-1 text-xs text-slate-500">{k[5]}</p>}</div>)}
    </div>

   </div>
  </section>
  <section className="container-editorial py-14 md:py-20">
   <p className="text-sm font-semibold tracking-widest text-[#BF0D51]">BOSPHORAS BOSALGO / TECHNOLOGY</p>
   <h2 className="mt-3 text-3xl font-bold md:text-4xl">{m[0]}</h2>
   <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {stages.map(({name,Icon,title,desc},i)=><article key={name} className={styles.module+" relative rounded-2xl border border-slate-200 p-6"}><div className="flex items-center justify-between"><Icon className="text-[#BF0D51]" size={32} strokeWidth={1.6}/><span className="font-mono text-sm text-slate-400">0{i+1}</span></div><p className="mt-6 text-xs font-semibold tracking-wider text-[#BF0D51]">MODULE 0{i+1}</p><h3 className="mt-2 text-xl font-bold">BosAlgo {name}™</h3><p className="mt-2 text-sm font-semibold text-slate-700">{title}</p><p className="mt-3 leading-7 text-slate-600">{desc}</p></article>)}
   </div>
   <div className="mt-8 flex items-start gap-4 rounded-2xl border border-[#eadfe5] bg-[#fff5f8] p-6"><CheckCircle2 className="shrink-0 text-[#BF0D51]" size={26}/><p className="leading-7">{v[9]}</p></div>
  </section>
  <section className="relative overflow-hidden bg-[#0b1421] text-white"><div aria-hidden="true" className={styles.grid}/><div aria-hidden="true" className={styles.scan}><div className={styles.beam}/></div>
   <div className="container-editorial relative grid gap-10 py-14 md:py-20 lg:grid-cols-2 lg:items-center">
    <div><p className="text-xs font-semibold tracking-widest text-[#ff91ba]">BOSALGO / ARCHITECTURE</p><h2 className="mt-4 text-3xl font-bold md:text-4xl">{v[16]}</h2><p className="mt-4 leading-8 text-slate-300">{r[2]}</p></div>
    <figure className="rounded-3xl border border-slate-600 bg-[#101e30] p-6">
     <div className="grid gap-3">
      {stages.map(({Icon,title,name},i)=><div key={name} className="flex items-center gap-4 rounded-xl border border-slate-600 p-4"><Icon size={22} className="shrink-0 text-[#ff91ba]"/><span className="font-mono text-xs text-slate-400">0{i+1}</span><div><span className="block text-sm font-semibold">BosAlgo {name}™</span><span className="block text-xs text-slate-300">{title}</span></div></div>)}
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
