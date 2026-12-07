import { trackEvent } from './measurement/client';
export function trackConversion(event: string, parameters: Record<string, string>) {
  trackEvent(event, parameters);
}
