import { readConsent } from './consent';
/** Only the supplier-documented opaque clientReference crosses the booking boundary. */
export async function attributedBookingHref(href: string): Promise<string> {
  if(process.env.NEXT_PUBLIC_VERCEL_ENV==='preview'||(typeof window!=='undefined'&&(/\.vercel\.app$/i.test(window.location.hostname)||['localhost','127.0.0.1'].includes(window.location.hostname))))return href;
  const consent = readConsent();
  if (!consent.analytics && !consent.advertising) return href;
  let url: URL;
  try { url = new URL(href, location.origin); } catch { return href; }
  if (url.protocol !== 'https:' || url.hostname !== 'booking.bosphoras.com' || !(/^\/(hotels|flights|booking)(\/|$)/.test(url.pathname) || url.pathname === '/')) return href;
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 1500);
  try {
    let oppref: string | undefined;
    if (consent.advertising) {
      const click = new URLSearchParams(location.search).get('oppref');
      try { const stored = JSON.parse(sessionStorage.getItem('bosphoras_attribution_v1') || '{}'); oppref = click || (stored.expires > Date.now() ? stored.oppref : undefined); } catch { oppref = click || undefined; }
      if (typeof oppref !== 'string' || !oppref.length || oppref.length > 2048 || /[\s\u0000-\u001f]/.test(oppref)) oppref = undefined;
    }
    const result = await fetch('/api/travel/attribution', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(oppref ? { oppref } : {}), signal: controller.signal });
    if (!result.ok) return href;
    const body = await result.json();
    if (!/^bp_[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(body.reference || '') || !readConsent().updatedAt || (!readConsent().analytics && !readConsent().advertising)) return href;
    url.searchParams.set('clientReference', body.reference);
    return url.toString();
  } catch { return href; }
  finally { clearTimeout(timer); }
}

