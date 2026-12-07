import { consentFromCookie } from './consent';
import { createSession, newAccess, revokeAccess, storeConfigured } from './store';
const cookieName = '__Secure-bosphoras_tracking_access';
function accessFrom(request: Request) {
  const value = (request.headers.get('cookie') || '').split(';').map(x => x.trim()).find(x => x.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  return value && /^[a-f0-9]{64}$/.test(value) ? value : undefined;
}
function accessCookie(value: string, host: string, age: number) {
  return `${cookieName}=${value}; Path=/; Max-Age=${age}; Secure; HttpOnly; SameSite=Lax${['bosphoras.com','www.bosphoras.com'].includes(host) ? '; Domain=bosphoras.com' : ''}`;
}
export async function handleAttributionSession(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const reply = (body: unknown, status: number, cookie?: string) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...(cookie ? { 'Set-Cookie': cookie } : {}) } });
  if (request.headers.get('origin') !== url.origin) return reply({ status: 'rejected' }, 403);
  if (!storeConfigured()) return reply({ status: 'not_configured' }, 503);
  const access = accessFrom(request);
  if (request.method === 'DELETE') {
    try { if (access) await revokeAccess(access); return reply({ status: 'revoked' }, 200, accessCookie('', url.hostname, 0)); }
    catch { return reply({ status: 'retry' }, 503); }
  }
  const consent = consentFromCookie(request.headers.get('cookie') || '');
  const privacy = request.headers.get('sec-gpc') === '1' || request.headers.get('dnt') === '1';
  if (privacy || (!consent.analytics && !consent.advertising)) return reply({ status: 'consent_required' }, 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({ status: 'rejected' }, 415);
  let body: Record<string, unknown>;
  try {
    const reader = request.body?.getReader(); if (!reader) return reply({ status: 'rejected' }, 400);
    const chunks: Uint8Array[] = []; let size = 0;
    while (true) { const chunk = await reader.read(); if (chunk.done) break; size += chunk.value.byteLength; if (size > 4096) { await reader.cancel(); return reply({ status: 'rejected' }, 413); } chunks.push(chunk.value); }
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).some(k => k !== 'oppref') || (body.oppref !== undefined && (typeof body.oppref !== 'string' || !body.oppref.length || body.oppref.length > 2048 || /[\s\u0000-\u001f]/.test(body.oppref)))) return reply({ status: 'rejected' }, 400);
  } catch { return reply({ status: 'rejected' }, 400); }
  try {
    const token = access || newAccess();
    const reference = await createSession(token, { analytics: consent.analytics, advertising: consent.advertising, ...(consent.advertising && typeof body.oppref === 'string' ? { oppref: body.oppref } : {}) });
    return reply({ reference }, 201, accessCookie(token, url.hostname, 30 * 86400));
  } catch { return reply({ status: 'unavailable' }, 503); }
}
