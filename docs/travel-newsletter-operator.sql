-- BOSPHORAS TRAVEL: owner-only newsletter operations (Supabase SQL Editor).
-- Do not grant these queries or an export endpoint to anon/authenticated users.
-- No raw tokens, hashes, rate buckets, credentials or unrelated tables are returned.
-- Query 1: overview; all statuses appear even when zero.
select s.status,count(n.email) as subscribers
from (values ('pending'),('confirmed'),('unsubscribed')) as s(status)
left join public.travel_newsletter_subscribers n on n.status=s.status
group by s.status order by s.status;

-- Query 2: opted-in audience by language; counts only.
select locale,count(*) as confirmed_subscribers
from public.travel_newsletter_subscribers
where status='confirmed' and confirmed_at is not null and unsubscribed_at is null
group by locale order by confirmed_subscribers desc,locale;

-- Query 3: consent funnel (events, not unique people) during previous 30 days.
select event,count(*) as events
from public.travel_newsletter_consent_events
where occurred_at>=now()-interval '30 days'
group by event order by event;

-- Query 4: retention REVIEW (read-only; proposed 30 / 7 days).
select
 (select count(*) from public.travel_newsletter_subscribers
  where status='pending' and consent_requested_at<now()-interval '30 days'
    and confirmed_at is null and unsubscribed_at is null
    and not exists(select 1 from public.travel_newsletter_consent_events e
      where e.email=travel_newsletter_subscribers.email and e.event in ('confirmed','unsubscribed'))) as expired_never_confirmed,
 (select count(*) from public.travel_newsletter_limits where window_start<now()-interval '7 days') as stale_rate_buckets;

-- Retention execution is intentionally NOT scheduled or enabled.
-- After owner/privacy review, run the separate transaction manually in SQL Editor.
-- Keep confirmed contacts and suppression history out of this deletion.
-- Do not use this to remove a previously unsubscribed contact who has re-requested consent.
-- BEGIN;
-- DELETE FROM public.travel_newsletter_subscribers s
-- WHERE s.status='pending' AND s.consent_requested_at<now()-interval '30 days'
-- AND s.confirmed_at IS NULL AND s.unsubscribed_at IS NULL
-- AND NOT EXISTS (SELECT 1 FROM public.travel_newsletter_consent_events e
--                 WHERE e.email=s.email AND e.event IN ('confirmed','unsubscribed'));
-- DELETE FROM public.travel_newsletter_limits WHERE window_start<now()-interval '7 days';
-- COMMIT;
-- Review inactive subscribers annually and suppression/consent evidence separately.
-- Marketing sends are NOT included. Re-check current consent at send time;
-- never use a stale export as authority to send. No automatic supplier data sharing.
