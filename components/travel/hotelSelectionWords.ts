import type {TravelLocale} from '@/lib/travel/i18n';
export const hotelSelectionWords:Record<TravelLocale,readonly [string,string,string,string]>={
fr:['Votre recherche exacte','Autres hôtels dans cette zone','Autres résultats momentanément indisponibles','Correspondance à confirmer'],
en:['Your exact search','Other hotels in this area','Other results temporarily unavailable','Match to be confirmed'],
tr:['Aradığınız otel','Bu bölgedeki diğer oteller','Diğer sonuçlar geçici olarak kullanılamıyor','Eşleşme doğrulanmalı'],
de:['Ihre genaue Suche','Weitere Hotels in dieser Gegend','Weitere Ergebnisse vorübergehend nicht verfügbar','Übereinstimmung bestätigen'],
es:['Tu búsqueda exacta','Otros hoteles de esta zona','Otros resultados temporalmente no disponibles','Coincidencia por confirmar'],
it:['La tua ricerca esatta','Altri hotel in questa zona','Altri risultati temporaneamente non disponibili','Corrispondenza da confermare'],
pt:['A sua pesquisa exata','Outros hotéis nesta zona','Outros resultados temporariamente indisponíveis','Correspondência a confirmar'],
ru:['Отель по вашему запросу','Другие отели в этом районе','Другие результаты временно недоступны','Совпадение требует подтверждения'],
ar:['الفندق الذي بحثت عنه','فنادق أخرى في هذه المنطقة','النتائج الأخرى غير متاحة مؤقتًا','يجب تأكيد التطابق'],
zh:['您搜索的酒店','此区域的其他酒店','其他结果暂时不可用','匹配待确认']
};

