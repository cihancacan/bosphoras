export const travelEvents = ['landing_view', 'hotel_search_submit', 'flight_search_submit', 'bosalgo_select_click', 'booking_engine_open'] as const;
export type TravelEvent = typeof travelEvents[number];
export function isTravelEvent(value: unknown): value is TravelEvent {
  return typeof value === 'string' && (travelEvents as readonly string[]).includes(value);
}
// Never infer registration, checkout or purchase from a link or a search.
export function openAIEvent(name: TravelEvent) {
  return name === 'landing_view'
    ? { type: 'page_viewed', data: { type: 'contents' } }
    : { type: 'custom', custom_event_name: name, data: { type: 'custom' } };
}
export function safeParameters(input: Record<string, string>): Record<string, string> {
  const allowed = ['service_id', 'action', 'language', 'hotel_id', 'section', 'contact_method', 'cta_id', 'form_id', 'error_type'];
  return Object.fromEntries(Object.entries(input).filter(([k,v]) => allowed.includes(k) && typeof v === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(v)));
}
export function safeCampaigns(search: string): Record<string, string> {
  const params = new URLSearchParams(search);
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_content'];
  // Do not retain free search terms, emails, URLs, click IDs from other platforms or arbitrary query fields.
  return Object.fromEntries(keys.flatMap(k => {
    const v = params.get(k);
    return v && /^[a-zA-Z0-9_. -]{1,100}$/.test(v) ? [[k, v]] : [];
  }));
}
export function safePage(pathname: string): string {
  // Token/confirmation and customer account paths are deliberately excluded.
  if (/newsletter|confirm|token|account|compte|admin|api\//i.test(pathname)) return '/';
  return pathname.replace(/[^\p{L}\p{N}/_-]/gu, '').slice(0, 300) || '/';
}

export function googleCampaigns(input: Record<string, string>): Record<string, string> {
  const names: Record<string,string> = { utm_source:'campaign_source', utm_medium:'campaign_medium', utm_campaign:'campaign_name', utm_id:'campaign_id', utm_content:'campaign_content' };
  return Object.fromEntries(Object.entries(input).flatMap(([key,value]) => names[key] ? [[names[key],value]] : []));
}
