import { consentFromCookie } from './consent';
import { isTravelEvent, openAIEvent } from './events';
const headers = { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' };
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });
export function measurementConfigured() {
  return process.env.OPENAI_MEASUREMENT_ENABLED === 'true' && Boolean(process.env.OPENAI_PIXEL_ID && process.env.OPENAI_CONVERSIONS_API_KEY);
}
export async function handleMeasurement(request: Request): Promise<Response> {
  // Explicit origin and browser cookie checks; no cross-origin writes or permissive CORS.
  if (request.headers.get('origin') !== new URL(request.url).origin) return reply(403, { status: 'rejected' });
  if (!consentFromCookie(request.headers.get('cookie') || '').advertising || request.headers.get('sec-gpc') === '1') return reply(403, { status: 'consent_required' });
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(415, { status: 'rejected' });
  if (!measurementConfigured()) return reply(503, { status: 'not_configured' });
  if (Number(request.headers.get('content-length') || 0) > 4096) return reply(413, { status: 'rejected' });
  let data: Record<string, unknown>;
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply(400, { status: 'rejected' });
    let size = 0; const chunks: Uint8Array[] = [];
    while (true) {
      const chunk = await reader.read(); if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > 4096) { await reader.cancel(); return reply(413, { status: 'rejected' }); }
      chunks.push(chunk.value);
    }
    data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error();
  } catch { return reply(400, { status: 'rejected' }); }
  if (Object.keys(data).some(k => !['name', 'event_id', 'timestamp_ms', 'oppref'].includes(k)) ||
      !isTravelEvent(data.name) || typeof data.event_id !== 'string' || !/^[a-f0-9-]{36}$/.test(data.event_id) ||
      !Number.isSafeInteger(data.timestamp_ms) || Math.abs(Date.now() - Number(data.timestamp_ms)) > 600000 ||
      (data.oppref !== undefined && (typeof data.oppref !== 'string' || !data.oppref.length || data.oppref.length > 2048 || /[\s\u0000-\u001f]/.test(data.oppref)))) return reply(400, { status: 'rejected' });
  const event = { ...openAIEvent(data.name), id: data.event_id, timestamp_ms: data.timestamp_ms,
    action_source: 'web', source_url: 'https://www.bosphoras.com', opt_out: true,
    ...(data.oppref ? { oppref: data.oppref } : {}),
  };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);
  try {
    const result = await fetch('https://bzr.openai.com/v1/events?pid=' + encodeURIComponent(process.env.OPENAI_PIXEL_ID!), {
      method: 'POST', headers: { Authorization: 'Bearer ' + process.env.OPENAI_CONVERSIONS_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ integration_source: 'bosphoras_travel', events: [event] }), signal: controller.signal,
    });
    // Never log a provider response, click reference, credential, IP or user agent.
    // Fixed vocabulary only: no payload, URL, click reference, timestamp, ID or customer data.
    if (result.ok) {
      console.info('[travel-measurement] accepted_by_provider', data.name);
      return reply(202, { status: 'accepted_by_provider' });
    }
    console.warn('[travel-measurement] provider_rejected', data.name, result.status);
    return reply(502, { status: 'provider_rejected' });
  } catch {
    console.warn('[travel-measurement] delivery_failed', data.name);
    return reply(502, { status: 'delivery_failed' });
  }
  finally { clearTimeout(timer); }
}
