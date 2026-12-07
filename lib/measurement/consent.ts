export const CONSENT_COOKIE = 'bosphoras_consent_v1';
export const CONSENT_CHANGED = 'bosphoras:consent-changed';
export type Consent = { version: 1; analytics: boolean; advertising: boolean; support: boolean; updatedAt: number };
export const deniedConsent = (): Consent => ({ version: 1, analytics: false, advertising: false, support: false, updatedAt: 0 });
const lifetime = 180 * 86400 * 1000;
export function parseConsent(value: string | undefined, now = Date.now()): Consent {
  try {
    const c = JSON.parse(decodeURIComponent(value || ''));
    if (c.version === 1 && ['analytics', 'advertising', 'support'].every(k => typeof c[k] === 'boolean') &&
        Number.isFinite(c.updatedAt) && c.updatedAt <= now && now - c.updatedAt < lifetime) return c;
  } catch {}
  return deniedConsent();
}
export function consentFromCookie(cookie: string): Consent {
  return parseConsent(cookie.split(';').map(v => v.trim()).find(v => v.startsWith(CONSENT_COOKIE + '='))?.slice(CONSENT_COOKIE.length + 1));
}
export function readConsent(): Consent {
  if (typeof window === 'undefined') return deniedConsent();
  const c = consentFromCookie(document.cookie);
  const privacy = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (privacy.globalPrivacyControl) c.advertising = false;
  if (navigator.doNotTrack === '1') { c.advertising = false; c.analytics = false; }
  return c;
}
export function clearMeasurementStorage() {
  try { sessionStorage.removeItem('bosphoras_attribution_v1'); } catch {}
  const hosts = location.hostname.split('.');
  const domains = ['', ...hosts.map((_, i) => '.' + hosts.slice(i).join('.'))];
  for (const part of document.cookie.split(';')) {
    const name = part.trim().split('=')[0];
    if (!/^(_ga($|_)|_gid$|_gat|_gcl_|__oppref$|__obref$|crisp-client)/.test(name)) continue;
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${domain ? '; Domain=' + domain : ''}`;
  }
}
export function saveConsent(choice: Pick<Consent, 'analytics' | 'advertising' | 'support'>) {
  const previous = readConsent();
  const next: Consent = { ...choice, version: 1, updatedAt: Date.now() };
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(next))}; Path=/; Max-Age=${lifetime / 1000}; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
  const reduction = (previous.analytics && !next.analytics) || (previous.advertising && !next.advertising) || (previous.support && !next.support);
  if (reduction) {
    // A fresh document stops loaded third-party runtimes, including automatic events.
    (window as unknown as Record<string, unknown>)['ga-disable-G-LV3SEJ5QM2'] = true;
    void fetch('/api/travel/attribution', { method: 'DELETE', credentials: 'same-origin', keepalive: true }).catch(() => {});
    clearMeasurementStorage();
    window.location.reload();
    return;
  }
  window.dispatchEvent(new Event(CONSENT_CHANGED));
}
