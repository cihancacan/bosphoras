-- Proposed schema only; review and run in the intended Bosphoras Supabase project.
begin;
create table if not exists public.travel_newsletter_subscribers (
 email text primary key check (length(email) between 3 and 254),
 locale text not null check (locale in ('fr','en','tr','de','es','it','pt','ru','ar','zh')),
 status text not null default 'pending' check (status in ('pending','confirmed','unsubscribed')),
 consent_version text not null,
 consent_requested_at timestamptz not null default now(),
 confirmed_at timestamptz,
 unsubscribed_at timestamptz,
 confirmation_hash text unique,
 confirmation_expires_at timestamptz,
 unsubscribe_hash text unique,
 last_sent_at timestamptz not null default now()
);
alter table public.travel_newsletter_subscribers enable row level security;
revoke all on public.travel_newsletter_subscribers from public,anon,authenticated;
grant select,insert,update,delete on public.travel_newsletter_subscribers to service_role;
create table if not exists public.travel_newsletter_limits (
 bucket text primary key, window_start timestamptz not null, attempts integer not null check(attempts>0)
);
alter table public.travel_newsletter_limits enable row level security;
revoke all on public.travel_newsletter_limits from public,anon,authenticated;
grant select,insert,update,delete on public.travel_newsletter_limits to service_role;
-- A separate global budget is intentionally independent of per-IP buckets.
-- These quotas are launch defaults, not provider limits; review with sender.
create table if not exists public.travel_newsletter_global_limits (
 singleton boolean primary key default true check(singleton),
 window_start timestamptz not null,
 attempts integer not null check(attempts>0)
);
alter table public.travel_newsletter_global_limits enable row level security;
revoke all on public.travel_newsletter_global_limits from public,anon,authenticated;
grant select,insert,update,delete on public.travel_newsletter_global_limits to service_role;

-- Minimal private consent history; no plaintext token, IP or user agent.
create table if not exists public.travel_newsletter_consent_events (
 id bigint generated always as identity primary key,
 email text not null references public.travel_newsletter_subscribers(email) on delete cascade,
 event text not null check(event in ('requested','confirmed','unsubscribed')),
 consent_version text not null,
 locale text not null check(locale in ('fr','en','tr','de','es','it','pt','ru','ar','zh')),
 occurred_at timestamptz not null default now()
);
alter table public.travel_newsletter_consent_events enable row level security;
revoke all on public.travel_newsletter_consent_events from public,anon,authenticated;
grant select,insert,delete on public.travel_newsletter_consent_events to service_role;
grant usage on sequence public.travel_newsletter_consent_events_id_seq to service_role;
create index if not exists travel_newsletter_events_email_idx on public.travel_newsletter_consent_events(email,occurred_at);
create or replace function public.travel_newsletter_record_consent()
returns trigger language plpgsql security invoker set search_path='' as $$
declare event_name text;
begin
 if TG_OP='INSERT' then
   event_name := case new.status when 'pending' then 'requested' else new.status end;
 elsif new.status is distinct from old.status or
       (new.status='pending' and new.consent_requested_at is distinct from old.consent_requested_at) then
   event_name := case new.status when 'pending' then 'requested' else new.status end;
 else
   return new;
 end if;
 insert into public.travel_newsletter_consent_events(email,event,consent_version,locale)
 values(new.email,event_name,new.consent_version,new.locale);
 return new;
end; $$;
revoke all on function public.travel_newsletter_record_consent() from public,anon,authenticated;
grant execute on function public.travel_newsletter_record_consent() to service_role;
drop trigger if exists travel_newsletter_consent_history on public.travel_newsletter_subscribers;
create trigger travel_newsletter_consent_history after insert or update on public.travel_newsletter_subscribers
 for each row execute function public.travel_newsletter_record_consent();

create or replace function public.travel_newsletter_reserve(p_email text,p_locale text,p_version text,p_hash text,p_unsub text,p_bucket text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer; changed integer;
begin
 insert into public.travel_newsletter_limits(bucket,window_start,attempts) values(p_bucket,now(),1)
 on conflict(bucket) do update set attempts=case when public.travel_newsletter_limits.window_start < now()-interval '1 hour' then 1 else public.travel_newsletter_limits.attempts+1 end,
 window_start=case when public.travel_newsletter_limits.window_start < now()-interval '1 hour' then now() else public.travel_newsletter_limits.window_start end returning attempts into n;
 if n>5 then return false; end if;
 insert into public.travel_newsletter_global_limits(singleton,window_start,attempts) values(true,now(),1)
 on conflict(singleton) do update set attempts=case when public.travel_newsletter_global_limits.window_start < now()-interval '1 hour' then 1 else public.travel_newsletter_global_limits.attempts+1 end,
 window_start=case when public.travel_newsletter_global_limits.window_start < now()-interval '1 hour' then now() else public.travel_newsletter_global_limits.window_start end returning attempts into n;
 if n>100 then return false; end if;
 insert into public.travel_newsletter_subscribers(email,locale,consent_version,confirmation_hash,confirmation_expires_at,unsubscribe_hash)
 values(p_email,p_locale,p_version,p_hash,now()+interval '24 hours',p_unsub)
 on conflict(email) do update set locale=excluded.locale,status='pending',consent_version=excluded.consent_version,consent_requested_at=now(),
 confirmation_hash=excluded.confirmation_hash,confirmation_expires_at=excluded.confirmation_expires_at,unsubscribe_hash=excluded.unsubscribe_hash,confirmed_at=null,unsubscribed_at=null,last_sent_at=now()
 where public.travel_newsletter_subscribers.status<>'confirmed' and public.travel_newsletter_subscribers.last_sent_at<now()-interval '15 minutes';
 get diagnostics changed=row_count;
 return changed=1;
end; $$;
revoke all on function public.travel_newsletter_reserve(text,text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.travel_newsletter_reserve(text,text,text,text,text,text) to service_role;
commit;
-- Schedule reviewed retention cleanup for expired pending rows and rate-limit buckets before activation.
-- Review retention policy with the owner before launch: expired pending entries and stale limits,
-- subscriber and consent evidence retention, data subject access/deletion and suppression list handling.
-- Test in isolated storage with a controlled email, including re-subscribe, repeat unsubscribe,
-- expired/invalid token, existing confirmed email, global and per-IP limits and service role only.
