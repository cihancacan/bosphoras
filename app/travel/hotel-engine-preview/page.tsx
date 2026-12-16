import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header } from '@/components/travel/TravelPages';
import { NuiteeBookingSupport } from '@/components/travel/NuiteeBookingSupport';
import { TravelMarketPhone } from '@/components/travel/TravelMarketIdentity';
import { travelLocaleCodes, type TravelLocale } from '@/lib/travel/i18n';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const metadata: Metadata = {
  title: 'Bosphoras | Hotel engine preview',
  robots: { index: false, follow: false, nocache: true },
};

type Params = Record<string, string | string[] | undefined>;
type Hotel = { id: string; name: string; city: string; country: string; address: string; image: string | null; stars: number | null };
type Reply = { status: 'ready'; hotels: Hotel[] } | { status: 'missing-key' | 'unavailable' | 'invalid' };
const base = 'https://api.liteapi.travel/v3.0';
const hotelIdPattern = /^lp[a-zA-Z0-9]{1,40}$/;
function one(params: Params, key: string) {
  const value = params[key];
  return typeof value === 'string' ? value.trim() : '';
}
function clean(value: unknown, max = 240) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
function imageUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port ? url.href : null;
  } catch { return null; }
}
function normalizeHotel(value: unknown): Hotel | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as Record<string, unknown>;
  const id = clean(row.id || row.hotelId, 48);
  const name = clean(row.name);
  if (!hotelIdPattern.test(id) || !name) return null;
  return { id, name, city: clean(row.city), country: clean(row.countryCode || row.country, 64),
    address: clean(row.address), image: imageUrl(row.thumbnail) || imageUrl(row.main_photo),
    stars: typeof row.starRating === 'number' && row.starRating >= 1 && row.starRating <= 5 ? row.starRating : null };
}
async function catalog(params: Params, locale: TravelLocale): Promise<Reply> {
  const id = one(params, 'hotelId'), name = one(params, 'name'), city = one(params, 'city'), country = one(params, 'country').toUpperCase();
  if (id ? !hotelIdPattern.test(id) : (!name && !city) || (name && name.length < 3) || (city && city.length < 2) || (!name && !country) || name.length > 120 || city.length > 100 || (country && !/^[A-Z]{2}$/.test(country))) return { status: 'invalid' };
  const key = process.env.NUITEE_API_KEY;
  if (!key) return { status: 'missing-key' };
  const url = new URL(base + (id ? '/data/hotel' : '/data/hotels'));
  url.searchParams.set('language', locale);
  if (id) url.searchParams.set('hotelId', id);
  else {
    if (name) url.searchParams.set('hotelName', name);
    if (city) url.searchParams.set('cityName', city);
    if (country) url.searchParams.set('countryCode', country);
    url.searchParams.set('limit', '12');
  }
  try {
    const response = await fetch(url, { headers: { 'X-API-Key': key, accept: 'application/json' },
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(8000) });
    if (!response.ok) return { status: 'unavailable' };
    const payload = await response.json();
    if (id ? !payload?.data || typeof payload.data !== 'object' || Array.isArray(payload.data) : !Array.isArray(payload?.data)) return { status: 'unavailable' };
    const values = id ? [payload.data] : payload.data.slice(0,12);
    const hotels: Hotel[] = [];
    for (const value of values) {
      const hotel = normalizeHotel(value);
      if (hotel && (!id || hotel.id === id) && !hotels.some(h => h.id === hotel.id)) hotels.push(hotel);
    }
    return { status: 'ready', hotels };
  } catch { return { status: 'unavailable' }; }
}
const labels: Record<TravelLocale, readonly [string,string,string,string,string,string,string,string,string,string,string,string]> = {
  fr: ['Trouvez votre hôtel','Nom de l’hôtel','Ville','Pays (code ISO)','Rechercher','Voir la fiche','Retour à la recherche','Aucun hôtel trouvé.','Service temporairement indisponible.','Accès API non configuré dans cet environnement.','Catalogue uniquement : disponibilités, chambres et tarifs pas encore validés.','Recherche invalide.'],
  en: ['Find your hotel','Hotel name','City','Country (ISO code)','Search','View hotel','Back to search','No hotels found.','Service temporarily unavailable.','API access is not configured in this environment.','Catalogue only: availability, rooms and rates not yet validated.','Invalid search.'],
  tr: ['Otelinizi bulun','Otel adı','Şehir','Ülke (ISO kodu)','Ara','Oteli görüntüle','Aramaya dön','Otel bulunamadı.','Hizmet geçici olarak kullanılamıyor.','Bu ortamda API erişimi yapılandırılmamış.','Yalnızca katalog: müsaitlik, odalar ve fiyatlar henüz doğrulanmadı.','Geçersiz arama.'],
  de: ['Finden Sie Ihr Hotel','Hotelname','Stadt','Land (ISO-Code)','Suchen','Hotel ansehen','Zurück zur Suche','Keine Hotels gefunden.','Dienst vorübergehend nicht verfügbar.','API-Zugang ist nicht konfiguriert.','Nur Katalog: Verfügbarkeit, Zimmer und Preise noch nicht bestätigt.','Ungültige Suche.'],
  es: ['Encuentra tu hotel','Nombre del hotel','Ciudad','País (código ISO)','Buscar','Ver hotel','Volver a la búsqueda','No se encontraron hoteles.','Servicio temporalmente no disponible.','El acceso API no está configurado.','Solo catálogo: disponibilidad, habitaciones y tarifas aún sin validar.','Búsqueda no válida.'],
  it: ['Trova il tuo hotel','Nome dell’hotel','Città','Paese (codice ISO)','Cerca','Vedi hotel','Torna alla ricerca','Nessun hotel trovato.','Servizio temporaneamente non disponibile.','Accesso API non configurato.','Solo catalogo: disponibilità, camere e tariffe non ancora verificate.','Ricerca non valida.'],
  pt: ['Encontre seu hotel','Nome do hotel','Cidade','País (código ISO)','Buscar','Ver hotel','Voltar à pesquisa','Nenhum hotel encontrado.','Serviço temporariamente indisponível.','Acesso à API não configurado.','Apenas catálogo: disponibilidade, quartos e tarifas ainda não validados.','Pesquisa inválida.'],
  ru: ['Найдите свой отель','Название отеля','Город','Страна (код ISO)','Найти','Посмотреть отель','Вернуться к поиску','Отели не найдены.','Сервис временно недоступен.','Доступ к API не настроен.','Только каталог: наличие, номера и цены ещё не проверены.','Некорректный запрос.'],
  ar: ['اعثر على فندقك','اسم الفندق','المدينة','الدولة (رمز ISO)','بحث','عرض الفندق','العودة إلى البحث','لم يتم العثور على فنادق.','الخدمة غير متاحة مؤقتًا.','الوصول إلى API غير مهيأ.','كتالوج فقط: لم يتم التحقق من التوافر والغرف والأسعار بعد.','بحث غير صالح.'],
  zh: ['查找酒店','酒店名称','城市','国家（ISO代码）','搜索','查看酒店','返回搜索','未找到酒店。','服务暂时不可用。','当前环境未配置 API 访问。','仅酒店目录：尚未验证空房、房型和价格。','搜索无效。'],
};
const languageLabels: Record<TravelLocale, string> = {fr:'Langue',en:'Language',tr:'Dil',de:'Sprache',es:'Idioma',it:'Lingua',pt:'Idioma',ru:'Язык',ar:'اللغة',zh:'语言'};
const path = '/travel/hotel-engine-preview';
export default async function HotelEnginePreview({ searchParams = {} }: { searchParams?: Params }) {
  if (process.env.VERCEL_ENV !== 'preview' || process.env.VERCEL_GIT_COMMIT_REF !== 'preview-hotel-engine' || process.env.HOTEL_ENGINE_PREVIEW_DISABLED === 'true') notFound();
  const language = one(searchParams, 'language');
  const locale: TravelLocale = travelLocaleCodes.includes(language as TravelLocale) ? language as TravelLocale : 'fr';
  const l = labels[locale];
  const name = one(searchParams,'name'), city = one(searchParams,'city'), country = one(searchParams,'country'), id = one(searchParams,'hotelId');
  const searched = Boolean(name || city || id);
  const reply = searched ? await catalog(searchParams, locale) : null;
  const context = new URLSearchParams({ language: locale, ...(name ? {name} : {}), ...(city ? {city} : {}), ...(country ? {country} : {}) });
  return <div lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-[#f5f7f8] text-[#183341]">
    <Header locale={locale} slug="" />
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{l[0]}</h1>
        <TravelMarketPhone/>
      </div>
      <p className="mt-3 rounded-lg border border-[#dce6e9] bg-white p-3 text-sm" role="status">Preview · {l[10]}</p>
      <form action={path} className="mt-4 grid gap-3 rounded-xl border border-[#dce6e9] bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <label className="min-w-0 text-sm font-semibold">{l[1]}<input name="name" defaultValue={name} maxLength={120} className="mt-1 w-full rounded-md border p-3 font-normal" /></label>
        <label className="min-w-0 text-sm font-semibold">{l[2]}<input name="city" defaultValue={city} maxLength={100} className="mt-1 w-full rounded-md border p-3 font-normal" /></label>
        <label className="min-w-0 text-sm font-semibold">{l[3]}<input name="country" defaultValue={country} placeholder="TR / GB / US" maxLength={2} className="mt-1 w-full rounded-md border p-3 font-normal" /></label>
        <label className="min-w-0 text-sm font-semibold">{languageLabels[locale]}<select name="language" defaultValue={locale} className="mt-1 w-full rounded-md border p-3 font-normal">{travelLocaleCodes.map(code=><option key={code} value={code}>{code.toUpperCase()}</option>)}</select></label>
        <button className="self-end rounded-md bg-[#BF0D51] px-5 py-3 font-semibold text-white">{l[4]}</button>
      </form>
      <div className="my-6 space-y-4">
        {id && <a href={path+'?'+context.toString()} className="inline-block text-sm font-semibold text-[#BF0D51] underline">{l[6]}</a>}
        {reply && reply.status !== 'ready' && <p role="alert" className="rounded-lg border bg-white p-4">{reply.status==='missing-key'?l[9]:reply.status==='invalid'?l[11]:l[8]}</p>}
        {reply?.status==='ready' && !reply.hotels.length && <p className="rounded-lg border bg-white p-4">{l[7]}</p>}
        {reply?.status==='ready' && reply.hotels.map(hotel=>{
          const query = new URLSearchParams(context); query.set('hotelId',hotel.id);
          return <article key={hotel.id} className="grid min-w-0 gap-4 overflow-hidden rounded-xl border border-[#dce6e9] bg-white p-4 sm:grid-cols-[180px_minmax(0,1fr)] lg:grid-cols-[220px_minmax(0,1fr)_160px]">
            {hotel.image ? <img src={hotel.image} referrerPolicy="no-referrer" alt={hotel.name} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-md object-cover" /> : <div className="aspect-[4/3] rounded-md bg-[#eef2f3]" aria-hidden="true"/>}
            <div className="min-w-0 break-words"><h2 className="text-xl font-bold">{hotel.name}</h2>{hotel.stars && <p aria-label={String(hotel.stars)} className="text-[#a17d48]">{'★'.repeat(Math.floor(hotel.stars))}</p>}<p className="mt-1 text-sm text-[#576b77]">{[hotel.city,hotel.country].filter(Boolean).join(' · ')}</p><p className="mt-1 text-sm">{hotel.address}</p></div>
            {!id && <a href={path+'?'+query.toString()} className="self-center rounded-md border border-[#BF0D51] p-3 text-center text-sm font-semibold text-[#BF0D51]">{l[5]}</a>}
          </article>;
        })}
      </div>
      <NuiteeBookingSupport locale={locale}/>
    </main>
  </div>;
}
