import { validSignature, validToken, parseConfirmedHotel } from './bookingProtocol';
import { storeConfigured, enqueueOrder, deliverOrder } from './store';
const reply = (body: unknown, status: number) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
export async function handleNuiteeWebhook(request: Request) {
  if (!process.env.NUITEE_WEBHOOK_SIGNING_SECRET || !process.env.NUITEE_WEBHOOK_AUTH_TOKEN) return reply({ status: 'signing_not_configured' }, 503);
  if (!validToken(request.headers.get('authorization'), process.env.NUITEE_WEBHOOK_AUTH_TOKEN)) return reply({ status: 'unauthorized' }, 401);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({ status: 'rejected' }, 415);
  let raw: Buffer;
  try {
    const reader = request.body?.getReader(); if (!reader) return reply({ status: 'rejected' }, 400);
    const chunks: Uint8Array[] = []; let size = 0;
    while (true) { const part = await reader.read(); if (part.done) break; size += part.value.byteLength; if (size > 131072) { await reader.cancel(); return reply({ status: 'rejected' }, 413); } chunks.push(part.value); }
    raw = Buffer.concat(chunks);
  } catch { return reply({ status: 'rejected' }, 400); }
  if (!validSignature(raw, request.headers.get('x-request-timestamp'), request.headers.get('x-request-signature'), process.env.NUITEE_WEBHOOK_SIGNING_SECRET)) return reply({ status: 'invalid_signature' }, 401);
  let envelope: unknown; try { envelope = JSON.parse(raw.toString('utf8')); } catch { return reply({ status: 'rejected' }, 400); }
  // No purchases until the real supplier payload and signature have been verified.
  if (process.env.NUITEE_PURCHASE_VERIFIED !== 'true' || !storeConfigured()) return reply({ status: 'purchase_not_enabled' }, 503);
  const order = parseConfirmedHotel(envelope);
  if (!order) return reply({ status: 'ignored' }, 202);
  try {
    if (await enqueueOrder(order) === 'ignored') return reply({ status: 'no_eligible_consent' }, 202);
    const sent = await deliverOrder(order.eventId);
    return reply({ status: sent ? 'processed' : 'retry_delivery' }, sent ? 200 : 503);
  } catch { return reply({ status: 'retry_storage' }, 503); }
}
