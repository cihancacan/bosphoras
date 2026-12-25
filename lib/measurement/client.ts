import { readConsent } from './consent';
import { isTravelEvent, safeCampaigns, safePage, safeParameters, googleCampaigns } from './events';
export const GA_ID = 'G-LV3SEJ5QM2';
type MeasurementWindow = Window & { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] };
let apiEnabled = false;
let analyticsReady = false;
let lastPage = '';
let attribution: Record<string, string> = {};
let oppref: string | undefined;
const storageKey = 'bosphoras_attribution_v1';
// Preview and local tests must not send production measurement or capture attribution.
function isPreviewTest(){return process.env.NEXT_PUBLIC_VERCEL_ENV==='preview'||(typeof window!=='undefined'&&(/\.vercel\.app$/i.test(window.location.hostname)||['localhost','127.0.0.1'].includes(window.location.hostname)));}
export function setAPIEnabled(enabled: boolean) { apiEnabled = enabled; }
function captureAttribution() {
  const c = readConsent();
  if (!c.analytics && !c.advertising) return;
  try {
    const stored = JSON.parse(sessionStorage.getItem(storageKey) || '{}');
    const valid = stored.expires > Date.now();
    const campaign = c.analytics ? safeCampaigns(location.search) : {};
    attribution = c.analytics ? (Object.keys(campaign).length ? campaign : valid ? safeCampaigns(new URLSearchParams(stored.campaign || {}).toString()) : {}) : {};
    const click = c.advertising ? new URLSearchParams(location.search).get('oppref') : null;
    oppref = c.advertising ? click || (valid ? stored.oppref : undefined) : undefined;
    if (typeof oppref !== 'string' || oppref.length > 2048 || /[\s\u0000-\u001f]/.test(oppref)) oppref = undefined;
    const expires = valid && (!click || click === stored.oppref) ? stored.expires : Date.now() + 30 * 86400000;
    sessionStorage.setItem(storageKey, JSON.stringify({ campaign: attribution, oppref, expires }));
  } catch { attribution = {}; oppref = undefined; }
}
export function configureGoogle() {
  if(isPreviewTest())return;
  const c = readConsent();
  // Google Ads is not in use; OpenAI uses our separate consented CAPI transport.
  if (!c.analytics) return;
  captureAttribution();
  const w = window as MeasurementWindow;
  if (!w.gtag) {
    w.dataLayer = [];
    w.gtag = function () { w.dataLayer!.push(arguments); };
    w.gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    w.gtag('set', 'ads_data_redaction', true);
    w.gtag('set', 'url_passthrough', false);
    w.gtag('js', new Date());
  }
  w.gtag('consent', 'update', { analytics_storage: c.analytics ? 'granted' : 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  const config = { ...googleCampaigns(attribution), cookie_expires: 180 * 86400, cookie_update: false, send_page_view: false, page_location: location.origin + safePage(location.pathname), page_referrer: '', page_title: 'Bosphoras', allow_google_signals: false, allow_ad_personalization_signals: false, allow_enhanced_conversions: false };
  if (c.analytics && !analyticsReady) { w.gtag('config', GA_ID, config); analyticsReady = true; }
  if (!document.getElementById('bosphoras-google-tag')) {
    const script = document.createElement('script');
    script.id = 'bosphoras-google-tag'; script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(script);
  }
}
export function trackEvent(name: string, parameters: Record<string, string> = {}) {
  if (typeof window === 'undefined' || isPreviewTest() || !/^[a-z][a-z0-9_]{0,63}$/.test(name)) return;
  const c = readConsent();
  if (!c.analytics && !c.advertising) return;
  try {
    captureAttribution();
    const eventId = crypto.randomUUID();
    const page = safePage(location.pathname);
    if (c.analytics && analyticsReady) (window as MeasurementWindow).gtag?.('event', name, {
      ...safeParameters(parameters), ...googleCampaigns(attribution), event_id: eventId,
      send_to: GA_ID, page_location: location.origin + page, page_referrer: '', page_title: 'Bosphoras',
    });
    if (c.advertising && apiEnabled && isTravelEvent(name)) {
      // CAPI is the only OpenAI transport: no SDK, automatic matching or browser duplicate.
      void fetch('/api/travel/measurement', { method: 'POST', credentials: 'same-origin', keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, event_id: eventId, timestamp_ms: Date.now(), ...(oppref ? { oppref } : {}) }),
      }).catch(() => {});
    }
  } catch { /* Measurement must never block a search or a reservation link. */ }
}
export function trackPage(pathname: string) {
  if(isPreviewTest())return;
  const c = readConsent();
  const key = pathname + ':' + c.analytics + ':' + c.advertising;
  if ((!c.analytics && !c.advertising) || key === lastPage) return;
  lastPage = key;
  if (/newsletter|confirm|account|compte|admin/i.test(pathname)) return;
  trackEvent('bosphoras_page_view');
  if (/\/travel(?:\/|$)|\/voyages(?:\/|$)|\/trips(?:\/|$)|\/reisen(?:\/|$)|\/seyahat(?:\/|$)|\/viajes(?:\/|$)|\/viaggi(?:\/|$)|\/viagens(?:\/|$)|\/puteshestviya(?:\/|$)|\/rihlat(?:\/|$)/.test(pathname)) trackEvent('landing_view');
}

