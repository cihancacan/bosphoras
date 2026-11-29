-- Dedicated login was provisioned securely outside Git; no password is stored here.
-- Run only after that login exists; this file grants no access to unrelated tables.
begin;

grant connect on database postgres to travel_newsletter_backend;
grant usage on schema public to travel_newsletter_backend;
grant select,insert,update on public.travel_newsletter_subscribers,public.travel_newsletter_limits,public.travel_newsletter_global_limits to travel_newsletter_backend;
grant select,insert on public.travel_newsletter_consent_events to travel_newsletter_backend;
grant usage on sequence public.travel_newsletter_consent_events_id_seq to travel_newsletter_backend;
grant execute on function public.travel_newsletter_reserve(text,text,text,text,text,text) to travel_newsletter_backend;
grant execute on function public.travel_newsletter_record_consent() to travel_newsletter_backend;
create policy travel_newsletter_backend_access on public.travel_newsletter_subscribers for all to travel_newsletter_backend using(true) with check(true);
create policy travel_newsletter_backend_access on public.travel_newsletter_limits for all to travel_newsletter_backend using(true) with check(true);
create policy travel_newsletter_backend_access on public.travel_newsletter_global_limits for all to travel_newsletter_backend using(true) with check(true);
create policy travel_newsletter_backend_access on public.travel_newsletter_consent_events for all to travel_newsletter_backend using(true) with check(true);
alter role travel_newsletter_backend set statement_timeout='10s';
alter role travel_newsletter_backend set lock_timeout='2s';
alter role travel_newsletter_backend set idle_in_transaction_session_timeout='15s';
commit;
