import type {TravelLocale} from '@/lib/travel/i18n';
export const hotelDistanceWords:Record<TravelLocale,readonly [string,string,string]>={
fr:['Les plus proches','Distance maximale à l’hôtel recherché','À vol d’oiseau de l’hôtel recherché'],
en:['Closest first','Maximum distance from searched hotel','Straight-line distance from searched hotel'],
tr:['En yakınlar','Aranan otele en fazla uzaklık','Aranan otele kuş uçuşu mesafe'],
de:['Nächste zuerst','Maximale Entfernung zum gesuchten Hotel','Luftlinie zum gesuchten Hotel'],
es:['Más cercanos','Distancia máxima al hotel buscado','Distancia en línea recta al hotel buscado'],
it:['Più vicini','Distanza massima dall’hotel cercato','Distanza in linea d’aria dall’hotel cercato'],
pt:['Mais próximos','Distância máxima ao hotel pesquisado','Distância em linha reta ao hotel pesquisado'],
ru:['Ближайшие','Максимальное расстояние до искомого отеля','Расстояние по прямой до искомого отеля'],
ar:['الأقرب أولاً','أقصى مسافة من الفندق المطلوب','المسافة بخط مستقيم من الفندق المطلوب'],
zh:['距离最近','距所搜酒店的最大距离','距所搜酒店的直线距离']
};

