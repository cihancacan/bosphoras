import type { TravelLocale } from '@/lib/travel/i18n';

type PublicRateCopy = {
  observed: string;
  confirm: string;
  fees: string;
  freeBefore: string;
  roomOnly: string;
  breakfast: string;
};

export const bosAlgoPublicRateCopy: Record<TravelLocale, PublicRateCopy> = {
  fr: { observed: 'Relevé le', confirm: 'Tarif et disponibilité à confirmer', fees: 'Taxes et frais affichés inclus', freeBefore: 'Annulation gratuite avant le', roomOnly: 'Sans repas', breakfast: 'Petit-déjeuner inclus' },
  en: { observed: 'Checked on', confirm: 'Confirm price and availability', fees: 'Displayed taxes and fees included', freeBefore: 'Free cancellation before', roomOnly: 'Room only', breakfast: 'Breakfast included' },
  de: { observed: 'Erfasst am', confirm: 'Preis und Verfügbarkeit prüfen', fees: 'Angezeigte Steuern und Gebühren inklusive', freeBefore: 'Kostenlose Stornierung vor dem', roomOnly: 'Ohne Verpflegung', breakfast: 'Frühstück inklusive' },
  tr: { observed: 'Kontrol tarihi', confirm: 'Fiyatı ve müsaitliği doğrulayın', fees: 'Gösterilen vergi ve ücretler dahil', freeBefore: 'Ücretsiz iptal için son tarih', roomOnly: 'Sadece oda', breakfast: 'Kahvaltı dahil' },
  es: { observed: 'Consultado el', confirm: 'Confirma el precio y la disponibilidad', fees: 'Impuestos y cargos mostrados incluidos', freeBefore: 'Cancelación gratuita antes del', roomOnly: 'Solo alojamiento', breakfast: 'Desayuno incluido' },
  it: { observed: 'Rilevato il', confirm: 'Verifica tariffa e disponibilità', fees: 'Tasse e costi indicati inclusi', freeBefore: 'Cancellazione gratuita prima del', roomOnly: 'Solo pernottamento', breakfast: 'Colazione inclusa' },
  pt: { observed: 'Consultado em', confirm: 'Confirme o preço e a disponibilidade', fees: 'Impostos e taxas exibidos incluídos', freeBefore: 'Cancelamento gratuito antes de', roomOnly: 'Somente hospedagem', breakfast: 'Café da manhã incluído' },
  ru: { observed: 'Проверено', confirm: 'Уточните цену и наличие', fees: 'Указанные налоги и сборы включены', freeBefore: 'Бесплатная отмена до', roomOnly: 'Без питания', breakfast: 'Завтрак включён' },
  ar: { observed: 'تم رصد السعر في', confirm: 'تحقق من السعر والتوفر', fees: 'تشمل الضرائب والرسوم المعروضة', freeBefore: 'إلغاء مجاني قبل', roomOnly: 'غرفة فقط', breakfast: 'الإفطار مشمول' },
  zh: { observed: '采价日期', confirm: '请确认价格及空房', fees: '含页面所示税费', freeBefore: '在此日期前可免费取消', roomOnly: '不含餐', breakfast: '含早餐' },
};

type CardCopy = {
  nightly: string;
  freeCancellation: string;
  photo: string;
  resized: string;
};

export const bosAlgoCardCopy: Record<TravelLocale, CardCopy> = {
  fr: { nightly: '/ nuit', freeCancellation: 'Annulation gratuite', photo: 'Photo', resized: 'Photo redimensionnée et recadrée à l’affichage' },
  en: { nightly: '/ night', freeCancellation: 'Free cancellation', photo: 'Photo', resized: 'Resized and cropped for display' },
  de: { nightly: '/ Nacht', freeCancellation: 'Kostenlose Stornierung', photo: 'Foto', resized: 'Für die Anzeige skaliert und zugeschnitten' },
  tr: { nightly: '/ gece', freeCancellation: 'Ücretsiz iptal', photo: 'Fotoğraf', resized: 'Görüntüleme için yeniden boyutlandırıldı ve kırpıldı' },
  es: { nightly: '/ noche', freeCancellation: 'Cancelación gratuita', photo: 'Foto', resized: 'Redimensionada y recortada para su visualización' },
  it: { nightly: '/ notte', freeCancellation: 'Cancellazione gratuita', photo: 'Foto', resized: 'Ridimensionata e ritagliata per la visualizzazione' },
  pt: { nightly: '/ noite', freeCancellation: 'Cancelamento gratuito', photo: 'Foto', resized: 'Redimensionada e recortada para exibição' },
  ru: { nightly: '/ ночь', freeCancellation: 'Бесплатная отмена', photo: 'Фото', resized: 'Размер и кадрирование изменены для показа' },
  ar: { nightly: '/ ليلة', freeCancellation: 'إلغاء مجاني', photo: 'الصورة', resized: 'تم تغيير حجم الصورة واقتصاصها للعرض' },
  zh: { nightly: '/ 晚', freeCancellation: '免费取消', photo: '照片', resized: '已缩放并裁剪以供展示' },
};
