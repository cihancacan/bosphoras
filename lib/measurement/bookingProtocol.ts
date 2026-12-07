import { createHash, timingSafeEqual } from 'node:crypto';
import { digest, validReference, type ConfirmedOrder } from './store';
export function validSignature(raw: Uint8Array, timestamp: string | null, signature: string | null, secret: string, now = Date.now()) {
  if (!secret || !timestamp || !/^\d{10}$/.test(timestamp) || !signature || !/^[a-f0-9]{128}$/.test(signature) || Math.abs(now - Number(timestamp) * 1000) > 300000) return false;
  // Nuitée's documented "HMAC" is SHA-512(raw bytes + secret + timestamp), not HMAC-SHA512.
  const expected = createHash('sha512').update(raw).update(secret).update(timestamp).digest();
  return timingSafeEqual(expected, Buffer.from(signature, 'hex'));
}
export function validToken(provided: string | null, expected: string | undefined) {
  if (!provided || !expected) return false;
  const value = provided.startsWith('Bearer ') ? provided.slice(7) : provided;
  const a = Buffer.from(value), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function amountMinor(value: unknown, currency: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency)) return null;
  try {
    const currencies = (Intl as unknown as { supportedValuesOf: (key: string) => string[] }).supportedValuesOf('currency');
    if (!currencies.includes(currency)) return null;
    const digits = new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits;
    const factor = 10 ** (digits ?? 2); const amount = Math.round(value * factor);
    return Number.isSafeInteger(amount) && Math.abs(value - amount / factor) < 1e-8 ? amount : null;
  } catch { return null; }
}
export function parseConfirmedHotel(envelope: unknown, now = Date.now()): ConfirmedOrder | null {
  if (!envelope || typeof envelope !== 'object' || Array.isArray(envelope)) return null;
  const e = envelope as Record<string, unknown>;
  if (e.sandbox !== false || e.event_name !== 'booking.book' || typeof e.event_id !== 'string' || !e.event_id.length || e.event_id.length > 200 || typeof e.response !== 'string' || e.response.length > 131072) return null;
  let booking: Record<string, unknown>;
  try { booking = JSON.parse(e.response); } catch { return null; }
  if (!booking || typeof booking !== 'object' || Array.isArray(booking) || booking.status !== 'CONFIRMED' || typeof booking.bookingId !== 'string' || !booking.bookingId.length || booking.bookingId.length > 200 || !validReference(booking.clientReference) || typeof booking.createdAt !== 'string') return null;
  const timestamp = Date.parse(booking.createdAt);
  if (!Number.isFinite(timestamp) || timestamp > now + 600000 || now - timestamp > 7 * 86400000) return null;
  const price = amountMinor(booking.price, booking.currency);
  if (price === null) return null;
  const voucher = booking.voucherTotalAmount === undefined ? 0 : amountMinor(booking.voucherTotalAmount, booking.currency);
  if (voucher === null || voucher > price) return null;
  const selling = booking.sellingPriceToUser === undefined ? price - voucher : amountMinor(booking.sellingPriceToUser, booking.currency);
  if (selling === null || selling !== price - voucher) return null;
  const orderHash = digest('nuitee:hotel:' + booking.bookingId);
  return { eventHash: digest('nuitee:event:' + e.event_id), eventType: 'booking.book', orderHash, reference: booking.clientReference, eventId: digest('bosphoras:order:' + orderHash), amountMinor: selling, currency: booking.currency as string, occurredAt: new Date(timestamp).toISOString() };
}
