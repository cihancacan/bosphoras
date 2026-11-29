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
create or replace function public.travel_newsletter_reserve(p_email text,p_locale text,p_version text,p_hash text,p_unsub text,p_bucket text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer; changed integer;
begin
 insert into public.travel_newsletter_limits(bucket,window_start,attempts) values(p_bucket,now(),1)
 on conflict(bucket) do update set attempts=case when public.travel_newsletter_limits.window_start < now()-interval '1 hour' then 1 else public.travel_newsletter_limits.attempts+1 end,
 window_start=case when public.travel_newsletter_limits.window_start < now()-interval '1 hour' then now() else public.travel_newsletter_limits.window_start end returning attempts into n;
 if n>5 then return false; end if;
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
