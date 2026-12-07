import type { TravelLocale } from '@/lib/travel/i18n';
type Copy = {currency:string;automatic:string;before:string;after:string;conversion:string;rounded:string;unavailable:string;credits:string};
export const bosAlgoCurrencyCopy: Record<TravelLocale,Copy> = {
 fr:{currency:'Devise',automatic:'Automatique',before:'Tarif Bosphoras avant remise',after:'Votre tarif Bosphoras',conversion:'Conversion depuis EUR · taux du',rounded:'Montants relevés arrondis sur le moteur Bosphoras.',unavailable:'La devise demandée est indisponible. Tarifs affichés en EUR.',credits:'Crédits photographiques'},
 en:{currency:'Currency',automatic:'Automatic',before:'Bosphoras price before discount',after:'Your Bosphoras rate',conversion:'Converted from EUR · exchange rates dated',rounded:'Amounts recorded as rounded on the Bosphoras booking engine.',unavailable:'Requested currency unavailable. Prices shown in EUR.',credits:'Photo credits'},
 de:{currency:'Währung',automatic:'Automatisch',before:'Bosphoras-Preis vor Rabatt',after:'Ihr Bosphoras-Preis',conversion:'Umrechnung aus EUR · Wechselkurs vom',rounded:'Beträge wie im Bosphoras-Buchungssystem gerundet erfasst.',unavailable:'Gewünschte Währung nicht verfügbar. Preise in EUR.',credits:'Bildnachweise'},
 tr:{currency:'Para birimi',automatic:'Otomatik',before:'İndirim öncesi Bosphoras fiyatı',after:'Bosphoras fiyatınız',conversion:'EUR üzerinden dönüşüm · kur tarihi',rounded:'Tutarlar Bosphoras rezervasyon motorunda yuvarlanmış olarak kaydedildi.',unavailable:'Seçilen para birimi kullanılamıyor. Fiyatlar EUR olarak gösteriliyor.',credits:'Fotoğraf kaynakları'},
 es:{currency:'Moneda',automatic:'Automática',before:'Tarifa Bosphoras antes del descuento',after:'Tu tarifa Bosphoras',conversion:'Conversión desde EUR · cambio del',rounded:'Importes registrados redondeados en el motor Bosphoras.',unavailable:'Moneda solicitada no disponible. Precios en EUR.',credits:'Créditos fotográficos'},
 it:{currency:'Valuta',automatic:'Automatica',before:'Tariffa Bosphoras prima dello sconto',after:'La tua tariffa Bosphoras',conversion:'Conversione da EUR · cambio del',rounded:'Importi rilevati arrotondati sul motore Bosphoras.',unavailable:'Valuta richiesta non disponibile. Prezzi in EUR.',credits:'Crediti fotografici'},
 pt:{currency:'Moeda',automatic:'Automática',before:'Tarifa Bosphoras antes do desconto',after:'Sua tarifa Bosphoras',conversion:'Conversão de EUR · câmbio de',rounded:'Valores registrados arredondados no motor Bosphoras.',unavailable:'Moeda solicitada indisponível. Preços em EUR.',credits:'Créditos fotográficos'},
 ru:{currency:'Валюта',automatic:'Автоматически',before:'Цена Bosphoras до скидки',after:'Ваша цена Bosphoras',conversion:'Пересчёт из EUR · курс от',rounded:'Суммы записаны с округлением, как в системе Bosphoras.',unavailable:'Выбранная валюта недоступна. Цены указаны в EUR.',credits:'Источники фотографий'},
 ar:{currency:'العملة',automatic:'تلقائي',before:'سعر بوسفوراس قبل الخصم',after:'سعرك مع بوسفوراس',conversion:'تحويل من EUR · سعر الصرف بتاريخ',rounded:'تم تسجيل المبالغ مقربة كما يعرضها محرك بوسفوراس.',unavailable:'العملة المطلوبة غير متاحة. الأسعار باليورو.',credits:'حقوق الصور'},
 zh:{currency:'货币',automatic:'自动',before:'Bosphoras折扣前价格',after:'您的Bosphoras价格',conversion:'由EUR换算 · 汇率日期',rounded:'金额按Bosphoras预订系统显示的舍入值记录。',unavailable:'所选货币暂不可用，价格以EUR显示。',credits:'图片来源'},
};

export const bosAlgoCurrencySearchCopy: Record<TravelLocale, {search: string; empty: string}> = {
  fr: {search:'Rechercher une devise', empty:'Aucune devise trouvée'},
  en: {search:'Search currencies', empty:'No currencies found'},
  de: {search:'Währung suchen', empty:'Keine Währung gefunden'},
  tr: {search:'Para birimi ara', empty:'Para birimi bulunamadı'},
  es: {search:'Buscar moneda', empty:'No se encontraron monedas'},
  it: {search:'Cerca valuta', empty:'Nessuna valuta trovata'},
  pt: {search:'Buscar moeda', empty:'Nenhuma moeda encontrada'},
  ru: {search:'Поиск валюты', empty:'Валюты не найдены'},
  ar: {search:'ابحث عن عملة', empty:'لم يتم العثور على عملات'},
  zh: {search:'搜索货币', empty:'未找到货币'},
};
