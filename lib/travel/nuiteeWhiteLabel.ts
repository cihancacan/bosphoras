/**
 * Direct entry to the account-owned Nuitée white-label search.
 * Only the supplier UI handles destination, hotel, dates, prices and checkout.
 * No intermediate Bosphoras search, iframe or third-party API requests.
 */
export const NUITEE_LEGACY_ORIGIN = 'https://bosphoras.nuitee.link';
export const NUITEE_CUSTOM_ORIGIN = 'https://booking.bosphoras.com';
// Direct account-owned reservation management URL confirmed by the site owner.
export const NUITEE_MANAGE_BOOKINGS_URL = 'https://booking.bosphoras.com/manage-bookings';

/** Verified public assistance section with Nuitée email and phone contacts. */
export const NUITEE_SUPPORT_URL = 'https://www.bosphoras.com/voyages';

/** The new domain is opt-in only after DNS, TLS, routes and attribution have been verified.
 * No arbitrary host, pathname, credentials or query can be configured as an origin. */
export function resolveNuiteeOrigin(configured?: string, verified?: string): string {
  if (verified !== 'true' || !configured) return NUITEE_LEGACY_ORIGIN;
  try {
    const url = new URL(configured.trim());
    if (url.origin === NUITEE_CUSTOM_ORIGIN && url.pathname === '/' &&
        !url.username && !url.password && !url.search && !url.hash && !url.port)
      return NUITEE_CUSTOM_ORIGIN;
  } catch {}
  return NUITEE_LEGACY_ORIGIN;
}
// Preview uses the same verified booking host as live production.
// Keep production's existing explicit domain configuration unchanged.
export const NUITEE_WHITE_LABEL_ORIGIN = process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview'
  ? NUITEE_CUSTOM_ORIGIN
  : resolveNuiteeOrigin(
    process.env.NEXT_PUBLIC_NUITEE_WHITE_LABEL_ORIGIN,
    process.env.NEXT_PUBLIC_NUITEE_CUSTOM_DOMAIN_VERIFIED,
  );
export const NUITEE_BOOKING_HOSTS = [new URL(NUITEE_WHITE_LABEL_ORIGIN).hostname];

function isNuiteeCustomDomainLive(): boolean {
  return NUITEE_WHITE_LABEL_ORIGIN === NUITEE_CUSTOM_ORIGIN;
}

export function getNuiteeProviderLocale(locale: string): string {
  return ['fr','en','ru','ar','de','tr','es','pt','it','zh'].includes(locale) ? locale : 'en';
}

export function getNuiteeWhiteLabelSearchHref(locale: string): string {
  const url = new URL(NUITEE_WHITE_LABEL_ORIGIN);
  url.searchParams.set('language', getNuiteeProviderLocale(locale));
  url.searchParams.set('currency', 'EUR');
  url.searchParams.set('clientReference', 'bosphoras_worldwide');
  return url.toString();
}

/**
 * Experiences is a distinct Nuitée Connect product. Its access and white-label
 * entry point must be enabled by Nuitée; never guess a /activities route.
 * Set this public URL only after verifying it in the partner dashboard.
 * Until then, the Bosphoras UX uses the existing private enquiry flow.
 */
export function getNuiteeExperiencesHref(): string | null {
  const configured = process.env.NEXT_PUBLIC_NUITEE_EXPERIENCES_URL?.trim();
  if (!configured) return null;
  try {
    const url = new URL(configured);
    if (url.protocol !== 'https:') return null;
    if (url.username || url.password || url.port) return null;
    if (url.hostname !== 'bosphoras.nuitee.link' && !url.hostname.endsWith('.nuitee.link') && !(isNuiteeCustomDomainLive() && url.hostname === 'booking.bosphoras.com')) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Exact account links are opt-in configuration, only after supplier dashboard verification.
 * Keep the existing supplier home fallback without guessing login or signup routes. */
export type NuiteeMemberAction = 'account' | 'login' | 'register';
export function getNuiteeMemberHref(locale: string, action: NuiteeMemberAction = 'account'): string | null {
  const configured = ({
    account: process.env.NEXT_PUBLIC_NUITEE_ACCOUNT_URL,
    login: process.env.NEXT_PUBLIC_NUITEE_LOGIN_URL,
    register: process.env.NEXT_PUBLIC_NUITEE_REGISTER_URL,
  })[action]?.trim();
  if (configured) {
    try {
      const url = new URL(configured);
      const allowed = url.hostname === 'bosphoras.nuitee.link' || (isNuiteeCustomDomainLive() && url.hostname === 'booking.bosphoras.com');
      if (url.protocol === 'https:' && allowed && !url.username && !url.password && !url.port) {
        url.searchParams.set('language', getNuiteeProviderLocale(locale));
        url.searchParams.set('currency', 'EUR');
        if (!url.searchParams.has('clientReference')) url.searchParams.set('clientReference', 'bosphoras_member');
        return url.toString();
      }
    } catch {}
  }
  return action === 'account' ? getNuiteeWhiteLabelSearchHref(locale) : null;
}

