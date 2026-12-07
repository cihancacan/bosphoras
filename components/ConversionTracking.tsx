'use client';
import { useEffect } from 'react';
import { trackConversion } from '@/lib/conversionAnalytics';
export function ConversionTracking() {
  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest('a');
      if (!link) return;
      const href = link.getAttribute('href') || '';
      try {
        const destination = new URL(href, location.origin);
        if (['booking.bosphoras.com', 'bosphoras.nuitee.link'].includes(destination.hostname) && destination.protocol === 'https:' &&
            (/^\/(hotels|flights|booking)(\/|$)/.test(destination.pathname) || destination.pathname === '/')) {
          trackConversion('booking_engine_open', { service_id: destination.pathname.startsWith('/flights') ? 'flights' : 'hotels' });
        }
      } catch {}
      if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) {
        trackConversion('contact_click', { contact_method: 'whatsapp' });
      } else if (href.startsWith('tel:') || href.startsWith('mailto:')) {
        trackConversion('contact_click', { contact_method: href.startsWith('tel:') ? 'phone' : 'email' });
      } else if (link.dataset.ctaId) {
        trackConversion('assessment_cta_click', { cta_id: link.dataset.ctaId });
      }
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, []);
  return null;
}
