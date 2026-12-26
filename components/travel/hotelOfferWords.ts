import type {TravelLocale} from '@/lib/travel/i18n';
const codes=['RO','BI','HB','FB','AI','DI','LI','BDI','BLI','LDI'] as const;
const plans:Record<TravelLocale,readonly string[]>={
fr:['Hébergement seul','Petit-déjeuner inclus','Demi-pension','Pension complète','Tout compris','Dîner inclus','Déjeuner inclus','Petit-déjeuner et dîner','Petit-déjeuner et déjeuner','Déjeuner et dîner'],
en:['Room only','Breakfast included','Half board','Full board','All inclusive','Dinner included','Lunch included','Breakfast and dinner','Breakfast and lunch','Lunch and dinner'],
tr:['Sadece oda','Kahvaltı dahil','Yarım pansiyon','Tam pansiyon','Her şey dahil','Akşam yemeği dahil','Öğle yemeği dahil','Kahvaltı ve akşam yemeği','Kahvaltı ve öğle yemeği','Öğle ve akşam yemeği'],
de:['Nur Übernachtung','Frühstück inklusive','Halbpension','Vollpension','All-inclusive','Abendessen inklusive','Mittagessen inklusive','Frühstück und Abendessen','Frühstück und Mittagessen','Mittag- und Abendessen'],
es:['Solo alojamiento','Desayuno incluido','Media pensión','Pensión completa','Todo incluido','Cena incluida','Almuerzo incluido','Desayuno y cena','Desayuno y almuerzo','Almuerzo y cena'],
it:['Solo pernottamento','Colazione inclusa','Mezza pensione','Pensione completa','Tutto incluso','Cena inclusa','Pranzo incluso','Colazione e cena','Colazione e pranzo','Pranzo e cena'],
pt:['Só alojamento','Pequeno-almoço incluído','Meia pensão','Pensão completa','Tudo incluído','Jantar incluído','Almoço incluído','Pequeno-almoço e jantar','Pequeno-almoço e almoço','Almoço e jantar'],
ru:['Без питания','Завтрак включён','Полупансион','Полный пансион','Всё включено','Ужин включён','Обед включён','Завтрак и ужин','Завтрак и обед','Обед и ужин'],
ar:['إقامة فقط','الإفطار مشمول','نصف إقامة','إقامة كاملة','شامل كلياً','العشاء مشمول','الغداء مشمول','الإفطار والعشاء','الإفطار والغداء','الغداء والعشاء'],
zh:['仅住宿','含早餐','半膳','全膳','全包','含晚餐','含午餐','含早餐和晚餐','含早餐和午餐','含午餐和晚餐']
};
export const offerWords:Record<TravelLocale,readonly string[]>={
fr:['Formule repas','Mode de paiement possible','Toutes les formules','Sur place','Paiement en ligne','Carte débitée ultérieurement','Offres remboursables','Aucune offre ne correspond à ces critères.','Conditions à confirmer','Comparer les offres','Réinitialiser'],
en:['Meal plan','Possible payment method','All options','At property','Online payment','Card charged later','Refundable offers','No offers match these criteria.','Terms to be confirmed','Compare offers','Reset'],
tr:['Yemek planı','Olası ödeme yöntemi','Tüm seçenekler','Tesiste','Online ödeme','Karttan daha sonra tahsilat','İade edilebilir teklifler','Bu kriterlere uygun teklif yok.','Koşullar doğrulanmalı','Teklifleri karşılaştır','Sıfırla'],
de:['Verpflegung','Mögliche Zahlungsart','Alle Optionen','Vor Ort','Online-Zahlung','Spätere Kartenbelastung','Erstattungsfähige Angebote','Keine passenden Angebote.','Bedingungen bestätigen','Angebote vergleichen','Zurücksetzen'],
es:['Régimen','Forma de pago posible','Todas las opciones','En el alojamiento','Pago en línea','Cargo posterior en tarjeta','Ofertas reembolsables','No hay ofertas coincidentes.','Condiciones por confirmar','Comparar ofertas','Restablecer'],
it:['Trattamento','Metodo di pagamento possibile','Tutte le opzioni','In struttura','Pagamento online','Addebito successivo','Offerte rimborsabili','Nessuna offerta corrispondente.','Condizioni da confermare','Confronta offerte','Reimposta'],
pt:['Regime de refeições','Método de pagamento possível','Todas as opções','No alojamento','Pagamento online','Débito posterior no cartão','Ofertas reembolsáveis','Nenhuma oferta corresponde.','Condições a confirmar','Comparar ofertas','Limpar'],
ru:['Тип питания','Возможный способ оплаты','Все варианты','В отеле','Оплата онлайн','Списание с карты позже','Возвратные предложения','Нет подходящих предложений.','Условия требуют подтверждения','Сравнить предложения','Сбросить'],
ar:['نظام الوجبات','طريقة الدفع الممكنة','جميع الخيارات','في الفندق','الدفع عبر الإنترنت','خصم البطاقة لاحقاً','عروض قابلة للاسترداد','لا توجد عروض مطابقة.','الشروط بحاجة إلى تأكيد','مقارنة العروض','إعادة ضبط'],
zh:['餐饮方案','可选付款方式','全部选项','到店付款','在线付款','稍后扣款','可退款报价','没有匹配的报价。','条款待确认','比较报价','重置']
};
export function boardLabel(locale:TravelLocale,code:string,fallback=''){const i=(codes as readonly string[]).indexOf(code);return i>=0?plans[locale][i]:fallback||offerWords[locale][8];}
export function paymentLabel(locale:TravelLocale,code:string){const w=offerWords[locale];return code==='PROPERTY_PAY'?w[3]:code==='NUITEE_PAY'?w[4]:code==='CREDIT_CARD_SCHEDULED'?w[5]:w[8];}

