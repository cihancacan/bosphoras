import { createHash, randomBytes, randomUUID } from 'node:crypto';
export const digest = (value: string) => createHash('sha256').update(value).digest('hex');
export const newAccess = () => randomBytes(32).toString('hex');
export const newReference = () => 'bp_' + randomUUID();
export const validReference = (value: unknown): value is string => typeof value === 'string' && /^bp_[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value);
export type Session = { reference_hash: string; access_hash: string; analytics: boolean; advertising: boolean; booking_analytics: boolean; booking_advertising: boolean; oppref: string | null; ga_client_id: string | null; ga_session_id: string | null; created_at: Date; expires_at: Date; revoked_at: Date | null };
export type ConfirmedOrder = { eventHash: string; eventType: string; orderHash: string; reference: string; eventId: string; amountMinor: number; currency: string; occurredAt: string };
let pool: any;
export function storeConfigured() { return Boolean(process.env.TRAVEL_MEASUREMENT_DATABASE_URL && (process.env.TRAVEL_MEASUREMENT_DATABASE_CA || process.env.TRAVEL_NEWSLETTER_DATABASE_CA)); }
export function getStorePool() {
  if (!storeConfigured()) throw new Error('measurement_store_unavailable');
  if (!pool) {
    const url = new URL(process.env.TRAVEL_MEASUREMENT_DATABASE_URL!);
    if (url.protocol !== 'postgresql:' || url.hostname !== 'aws-1-eu-west-3.pooler.supabase.com' || url.port !== '6543' || decodeURIComponent(url.username) !== 'travel_measurement_backend.udbzytlmcnljlegmolcx' || url.pathname !== '/postgres' || url.search || url.hash) throw new Error('measurement_store_configuration');
    const { Pool } = require('pg');
    pool = new Pool({ connectionString: url.toString(), ssl: { rejectUnauthorized: true, ca: Buffer.from((process.env.TRAVEL_MEASUREMENT_DATABASE_CA || process.env.TRAVEL_NEWSLETTER_DATABASE_CA)!, 'base64').toString('utf8') }, max: 1, connectionTimeoutMillis: 5000, query_timeout: 5000, idleTimeoutMillis: 10000, allowExitOnIdle: true });
    pool.on('error', () => { /* Never log credentials or event data. */ });
  }
  return pool;
}
export async function createSession(access: string, input: { analytics: boolean; advertising: boolean; oppref?: string; clientId?: string; sessionId?: string }, parent?: Session) {
  const reference = newReference();
  const db = getStorePool();
  const count = await db.query('select count(*)::int as n from travel_measurement.sessions where access_hash=$1 and created_at>now()-interval \'1 day\'', [digest(access)]);
  if (count.rows[0].n >= 50) throw new Error('measurement_session_limit');
  await db.query(`insert into travel_measurement.sessions(reference_hash,access_hash,analytics,advertising,booking_analytics,booking_advertising,oppref,ga_client_id,ga_session_id) values($1,$2,$3,$4,$5,$6,$7,$8,$9)`, [digest(reference), digest(access), input.analytics, input.advertising, parent?.booking_analytics ?? false, parent?.booking_advertising ?? false, input.advertising ? input.oppref || null : null, input.analytics ? input.clientId || null : null, input.analytics ? input.sessionId || null : null]);
  // Retention is bounded independently of the supplier's booking data.
  await db.query("delete from travel_measurement.sessions where expires_at<now(); delete from travel_measurement.webhook_receipts where received_at<now()-interval '60 days'");
  return reference;
}
export async function getSession(reference: string, access: string): Promise<Session | null> {
  const r = await getStorePool().query('select * from travel_measurement.sessions where reference_hash=$1 and access_hash=$2 and revoked_at is null and expires_at>now()', [digest(reference), digest(access)]);
  return r.rows[0] || null;
}
export async function setBookingConsent(reference: string, access: string, analytics: boolean, advertising: boolean) {
  await getStorePool().query('update travel_measurement.sessions set booking_analytics=$3,booking_advertising=$4 where reference_hash=$1 and access_hash=$2 and revoked_at is null and expires_at>now()', [digest(reference), digest(access), analytics, advertising]);
}
export async function revokeAccess(access: string) {
  await getStorePool().query('delete from travel_measurement.sessions where access_hash=$1', [digest(access)]);
}
export async function enqueueOrder(order: ConfirmedOrder): Promise<'ready' | 'ignored'> {
  const client = await getStorePool().connect();
  try {
    await client.query('begin');
    const r = await client.query('select * from travel_measurement.sessions where reference_hash=$1 for update', [digest(order.reference)]);
    const s: Session | undefined = r.rows[0];
    if (!s || s.revoked_at || new Date(s.expires_at).getTime() <= Date.now() || new Date(s.created_at).getTime() > Date.parse(order.occurredAt) + 60000 || (!s.analytics && !s.advertising) || (!s.booking_analytics && !s.booking_advertising)) { await client.query('rollback'); return 'ignored'; }
    await client.query('insert into travel_measurement.webhook_receipts(event_hash,event_type,order_hash) values($1,$2,$3) on conflict(event_hash) do nothing', [order.eventHash, order.eventType, order.orderHash]);
    await client.query(`insert into travel_measurement.outbox(event_id,reference_hash,order_hash,amount_minor,currency,occurred_at,openai_status,ga4_status) values($1,$2,$3,$4,$5,$6,$7,$8) on conflict(order_hash) do nothing`, [order.eventId, s.reference_hash, order.orderHash, order.amountMinor, order.currency, order.occurredAt, s.advertising && s.booking_advertising ? 'pending' : 'suppressed', s.analytics && s.booking_analytics ? 'pending' : 'suppressed']);
    await client.query('commit'); return 'ready';
  } catch { await client.query('rollback'); throw new Error('measurement_order_storage'); }
  finally { client.release(); }
}
export async function deliverOrder(eventId: string): Promise<boolean> {
  const db = getStorePool();
  const r = await db.query(`update travel_measurement.outbox set lease_until=now()+interval '15 seconds',attempts=attempts+1 where event_id=$1 and openai_status='pending' and (lease_until is null or lease_until<now()) returning *`, [eventId]);
  if (!r.rows[0]) {
    const current = await db.query('select openai_status from travel_measurement.outbox where event_id=$1', [eventId]);
    return current.rows[0]?.openai_status !== 'pending';
  }
  const order = r.rows[0];
  const lookup = await db.query('select * from travel_measurement.sessions where reference_hash=$1 and revoked_at is null and expires_at>now()', [order.reference_hash]);
  const s: Session | undefined = lookup.rows[0];
  if (!s?.advertising || !s.booking_advertising || Date.now() - new Date(order.occurred_at).getTime() >= 7 * 86400000) {
    await db.query("update travel_measurement.outbox set openai_status='suppressed',lease_until=null where event_id=$1", [eventId]); return true;
  }
  if (process.env.OPENAI_MEASUREMENT_ENABLED !== 'true' || !process.env.OPENAI_PIXEL_ID || !process.env.OPENAI_CONVERSIONS_API_KEY) { await db.query('update travel_measurement.outbox set lease_until=null where event_id=$1', [eventId]); return false; }
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 5000);
  let sent = false;
  try {
    const response = await fetch('https://bzr.openai.com/v1/events?pid=' + encodeURIComponent(process.env.OPENAI_PIXEL_ID), { method: 'POST', signal: controller.signal, headers: { Authorization: 'Bearer ' + process.env.OPENAI_CONVERSIONS_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ integration_source: 'bosphoras_travel', events: [{ id: eventId, type: 'order_created', timestamp_ms: new Date(order.occurred_at).getTime(), action_source: 'web', source_url: 'https://booking.bosphoras.com', opt_out: true, ...(s.oppref ? { oppref: s.oppref } : {}), data: { type: 'contents', amount: Number(order.amount_minor), currency: order.currency } }] }) });
    sent = response.ok;
  } catch { /* The provider retries the signed webhook; eventId is stable across attempts. */ }
  finally { clearTimeout(timer); }
  await db.query("update travel_measurement.outbox set openai_status=case when $2 then 'sent' else 'pending' end,lease_until=null where event_id=$1", [eventId, sent]);
  return sent;
}
export async function verifiedOrders(reference: string, access: string) {
  const r = await getStorePool().query(`select o.event_id,o.amount_minor,o.currency from travel_measurement.outbox o join travel_measurement.sessions s on s.reference_hash=o.reference_hash where s.reference_hash=$1 and s.access_hash=$2 and s.analytics and s.booking_analytics and s.revoked_at is null and s.expires_at>now() and o.ga4_status='pending'`, [digest(reference), digest(access)]);
  return r.rows.map((row: any) => ({ event_id: row.event_id, amount_minor: Number(row.amount_minor), currency: row.currency }));
}
