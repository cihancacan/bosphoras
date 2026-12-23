-- Apply only after club-schema-test.sql and club-admin-schema-test.sql on isolated test database.
begin;
create table public.club_payments (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.club_profiles(user_id),
 amount_minor integer not null check(amount_minor>0),
 currency text not null check(currency in ('usd','eur','gbp','try','aed','sar','qar','cad','chf')),
 locale text not null check(locale in ('fr','en','tr','ar','ru','de','es','it','pt','zh')),
 return_origin text not null check(return_origin ~ '^https://[-a-z0-9]+[.]vercel[.]app check(state in ('pending','paid','expired','review','refunded','partial_refund')),
 stripe_session_id text unique,
 stripe_payment_intent text unique,
 refunded_minor integer not null default 0 check(refunded_minor>=0 and refunded_minor<=amount_minor),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.club_payments enable row level security;
revoke all on table public.club_payments from public,anon,authenticated;
grant select,insert,update on table public.club_payments to service_role;
create unique index club_one_pending_payment on public.club_payments(user_id) where state='pending';
alter table public.club_memberships alter column code_id drop not null;
alter table public.club_memberships add column payment_id uuid unique references public.club_payments(id);
alter table public.club_memberships add constraint club_membership_source check((code_id is null)<>(payment_id is null));
create function public.club_begin_checkout(p_user uuid,p_amount integer,p_currency text,p_locale text,p_origin text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare o public.club_payments%rowtype;
begin
 perform 1 from public.club_profiles where user_id=p_user for update;
 if not found then return jsonb_build_object('error','unavailable');end if;
 if exists(select 1 from public.club_memberships where user_id=p_user and status in ('active','suspended') and ends_at>now()) then return jsonb_build_object('error','already_active');end if;
 if exists(select 1 from public.club_payments where user_id=p_user and state in ('review','partial_refund')) then return jsonb_build_object('error','review');end if;
 select * into o from public.club_payments where user_id=p_user and state='pending';
 if found then
  if o.amount_minor<>p_amount or o.currency<>p_currency then return jsonb_build_object('error','pending_other_price');end if;
  return to_jsonb(o);
 end if;
 insert into public.club_payments(user_id,amount_minor,currency,locale,return_origin) values(p_user,p_amount,p_currency,p_locale,p_origin) returning * into o;
 return to_jsonb(o);
end $$;
create function public.club_payment_event(p_order uuid,p_kind text,p_amount integer,p_currency text,p_session text,p_intent text,p_refunded integer)
returns text language plpgsql security invoker set search_path='' as $$
declare o public.club_payments%rowtype; v_user uuid; v_now timestamptz:=now();
begin
 select user_id into v_user from public.club_payments where id=p_order;
 if not found then return 'unknown';end if;
 perform 1 from public.club_profiles where user_id=v_user for update;
 select * into o from public.club_payments where id=p_order for update;
 if o.amount_minor<>p_amount or o.currency<>p_currency then return 'mismatch';end if;
 if (o.stripe_session_id is not null and p_session is not null and o.stripe_session_id<>p_session) or (o.stripe_payment_intent is not null and p_intent is not null and o.stripe_payment_intent<>p_intent) then return 'mismatch';end if;
 if p_kind='attach' then
  if p_session is null then return 'mismatch';end if;
  update public.club_payments set stripe_session_id=coalesce(stripe_session_id,p_session),updated_at=v_now where id=p_order;
  return o.state;
 elsif p_kind='expired' then
  if o.state='pending' then update public.club_payments set state='expired',stripe_session_id=coalesce(stripe_session_id,p_session),updated_at=v_now where id=p_order;end if;
  return 'ok';
 elsif p_kind='paid' then
  if p_session is null or p_intent is null then return 'mismatch';end if;
  if o.state in ('paid','refunded','partial_refund','review') then return 'ok';end if;
  if exists(select 1 from public.club_memberships where user_id=o.user_id and status in ('active','suspended') and ends_at>v_now) or o.state<>'pending' then
   update public.club_payments set state='review',stripe_session_id=p_session,stripe_payment_intent=p_intent,updated_at=v_now where id=p_order;
   insert into public.club_audit_logs(actor_id,event,subject_id) values(o.user_id,'payment_requires_review',p_order);
   return 'ok';
  end if;
  update public.club_payments set state='paid',stripe_session_id=p_session,stripe_payment_intent=p_intent,updated_at=v_now where id=p_order;
  insert into public.club_memberships(user_id,payment_id,status,starts_at,ends_at) values(o.user_id,p_order,'active',v_now,v_now+interval '12 months');
  insert into public.club_audit_logs(actor_id,event,subject_id) values(o.user_id,'stripe_membership_activated',p_order);
  return 'ok';
 elsif p_kind='refund' then
  if p_intent is null or p_refunded<=0 or p_refunded>o.amount_minor then return 'mismatch';end if;
  if p_refunded<=o.refunded_minor then return 'ok';end if;
  update public.club_payments set stripe_payment_intent=p_intent,refunded_minor=p_refunded,state=case when p_refunded=o.amount_minor then 'refunded' else 'partial_refund' end,updated_at=v_now where id=p_order;
  update public.club_memberships set status=case when p_refunded=o.amount_minor then 'refunded' else 'suspended' end where payment_id=p_order;
  insert into public.club_audit_logs(actor_id,event,subject_id) values(o.user_id,'stripe_refund_received',p_order);
  return 'ok';
 end if;
 return 'mismatch';
end $$;
revoke all on function public.club_begin_checkout(uuid,integer,text,text,text) from public,anon,authenticated;
grant execute on function public.club_begin_checkout(uuid,integer,text,text,text) to service_role;
revoke all on function public.club_payment_event(uuid,text,integer,text,text,text,integer) from public,anon,authenticated;
grant execute on function public.club_payment_event(uuid,text,integer,text,text,text,integer) to service_role;
-- The pass redemption procedure shares the profile row lock with checkout.
create or replace function public.club_redeem_code(p_user uuid,p_hash text)
returns text language plpgsql security invoker set search_path='' as $$
declare
 v_code public.club_activation_codes%rowtype;
 v_attempts integer;
 v_now timestamptz:=now();
begin
 -- Serializes redemptions for the same member. The code row lock serializes across members.
 perform 1 from public.club_profiles where user_id=p_user for update;
 if not found then return 'unavailable'; end if;
 if exists(select 1 from public.club_payments where user_id=p_user and state in ('pending','review','partial_refund')) then return 'unavailable';end if;
 insert into public.club_activation_attempts(user_id,bucket,attempts)
 values(p_user,date_trunc('hour',v_now),1)
 on conflict(user_id,bucket) do update set attempts=public.club_activation_attempts.attempts+1
 returning attempts into v_attempts;
 if v_attempts>5 then return 'rate_limited'; end if;
 if exists(select 1 from public.club_memberships where user_id=p_user and status='suspended' and ends_at>v_now) then return 'unavailable'; end if;
 if exists(select 1 from public.club_memberships where user_id=p_user and status='active' and ends_at>v_now) then return 'already_active'; end if;
 select c.* into v_code from public.club_activation_codes c
 join public.club_distributors d on d.id=c.distributor_id
 where c.code_hash=p_hash and c.status='ready' and c.redeemed_by is null
 and d.enabled and (c.expires_at is null or c.expires_at>v_now)
 for update of c;
 if not found then return 'invalid'; end if;
 update public.club_activation_codes set status='redeemed',redeemed_by=p_user,redeemed_at=v_now where id=v_code.id;
 insert into public.club_memberships(user_id,code_id,status,starts_at,ends_at)
 values(p_user,v_code.id,'active',v_now,v_now+interval '12 months');
 insert into public.club_audit_logs(actor_id,event,subject_id) values(p_user,'pass_redeemed',v_code.id);
 return 'activated';
end $$;
revoke all on function public.club_redeem_code(uuid,text) from public,anon,authenticated;
grant execute on function public.club_redeem_code(uuid,text) to service_role;
commit;
),
 state text not null default 'pending' check(state in ('pending','paid','expired','review','refunded','partial_refund')),
 stripe_session_id text unique,
 stripe_payment_intent text unique,
 refunded_minor integer not null default 0 check(refunded_minor>=0 and refunded_minor<=amount_minor),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.club_payments enable row level security;
revoke all on table public.club_payments from public,anon,authenticated;
grant select,insert,update on table public.club_payments to service_role;
create unique index club_one_pending_payment on public.club_payments(user_id) where state='pending';
alter table public.club_memberships alter column code_id drop not null;
alter table public.club_memberships add column payment_id uuid unique references public.club_payments(id);
alter table public.club_memberships add constraint club_membership_source check((code_id is null)<>(payment_id is null));
create function public.club_begin_checkout(p_user uuid,p_amount integer,p_currency text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare o public.club_payments%rowtype;
begin
 perform 1 from public.club_profiles where user_id=p_user for update;
 if not found then return jsonb_build_object('error','unavailable');end if;
 if exists(select 1 from public.club_memberships where user_id=p_user and status in ('active','suspended') and ends_at>now()) then return jsonb_build_object('error','already_active');end if;
 if exists(select 1 from public.club_payments where user_id=p_user and state in ('review','partial_refund')) then return jsonb_build_object('error','review');end if;
 select * into o from public.club_payments where user_id=p_user and state='pending';
 if found then
  if o.amount_minor<>p_amount or o.currency<>p_currency then return jsonb_build_object('error','pending_other_price');end if;
  return to_jsonb(o);
 end if;
 insert into public.club_payments(user_id,amount_minor,currency) values(p_user,p_amount,p_currency) returning * into o;
 return to_jsonb(o);
end $$;
create function public.club_payment_event(p_order uuid,p_kind text,p_amount integer,p_currency text,p_session text,p_intent text,p_refunded integer)
returns text language plpgsql security invoker set search_path='' as $$
declare o public.club_payments%rowtype; v_user uuid; v_now timestamptz:=now();
begin
 select user_id into v_user from public.club_payments where id=p_order;
 if not found then return 'unknown';end if;
 perform 1 from public.club_profiles where user_id=v_user for update;
 select * into o from public.club_payments where id=p_order for update;
 if o.amount_minor<>p_amount or o.currency<>p_currency then return 'mismatch';end if;
 if (o.stripe_session_id is not null and p_session is not null and o.stripe_session_id<>p_session) or (o.stripe_payment_intent is not null and p_intent is not null and o.stripe_payment_intent<>p_intent) then return 'mismatch';end if;
 if p_kind='attach' then
  if p_session is null then return 'mismatch';end if;
  update public.club_payments set stripe_session_id=coalesce(stripe_session_id,p_session),updated_at=v_now where id=p_order;
  return o.state;
 elsif p_kind='expired' then
  if o.state='pending' then update public.club_payments set state='expired',stripe_session_id=coalesce(stripe_session_id,p_session),updated_at=v_now where id=p_order;end if;
  return 'ok';
 elsif p_kind='paid' then
  if p_session is null or p_intent is null then return 'mismatch';end if;
  if o.state in ('paid','refunded','partial_refund','review') then return 'ok';end if;
  if exists(select 1 from public.club_memberships where user_id=o.user_id and status in ('active','suspended') and ends_at>v_now) or o.state<>'pending' then
   update public.club_payments set state='review',stripe_session_id=p_session,stripe_payment_intent=p_intent,updated_at=v_now where id=p_order;
   insert into public.club_audit_logs(actor_id,event,subject_id) values(o.user_id,'payment_requires_review',p_order);
   return 'ok';
  end if;
  update public.club_payments set state='paid',stripe_session_id=p_session,stripe_payment_intent=p_intent,updated_at=v_now where id=p_order;
  insert into public.club_memberships(user_id,payment_id,status,starts_at,ends_at) values(o.user_id,p_order,'active',v_now,v_now+interval '12 months');
  insert into public.club_audit_logs(actor_id,event,subject_id) values(o.user_id,'stripe_membership_activated',p_order);
  return 'ok';
 elsif p_kind='refund' then
  if p_intent is null or p_refunded<=0 or p_refunded>o.amount_minor then return 'mismatch';end if;
  if p_refunded<=o.refunded_minor then return 'ok';end if;
  update public.club_payments set stripe_payment_intent=p_intent,refunded_minor=p_refunded,state=case when p_refunded=o.amount_minor then 'refunded' else 'partial_refund' end,updated_at=v_now where id=p_order;
  update public.club_memberships set status=case when p_refunded=o.amount_minor then 'refunded' else 'suspended' end where payment_id=p_order;
  insert into public.club_audit_logs(actor_id,event,subject_id) values(o.user_id,'stripe_refund_received',p_order);
  return 'ok';
 end if;
 return 'mismatch';
end $$;
revoke all on function public.club_begin_checkout(uuid,integer,text,text,text) from public,anon,authenticated;
grant execute on function public.club_begin_checkout(uuid,integer,text,text,text) to service_role;
revoke all on function public.club_payment_event(uuid,text,integer,text,text,text,integer) from public,anon,authenticated;
grant execute on function public.club_payment_event(uuid,text,integer,text,text,text,integer) to service_role;
-- The pass redemption procedure shares the profile row lock with checkout.
create or replace function public.club_redeem_code(p_user uuid,p_hash text)
returns text language plpgsql security invoker set search_path='' as $$
declare
 v_code public.club_activation_codes%rowtype;
 v_attempts integer;
 v_now timestamptz:=now();
begin
 -- Serializes redemptions for the same member. The code row lock serializes across members.
 perform 1 from public.club_profiles where user_id=p_user for update;
 if not found then return 'unavailable'; end if;
 if exists(select 1 from public.club_payments where user_id=p_user and state in ('pending','review','partial_refund')) then return 'unavailable';end if;
 insert into public.club_activation_attempts(user_id,bucket,attempts)
 values(p_user,date_trunc('hour',v_now),1)
 on conflict(user_id,bucket) do update set attempts=public.club_activation_attempts.attempts+1
 returning attempts into v_attempts;
 if v_attempts>5 then return 'rate_limited'; end if;
 if exists(select 1 from public.club_memberships where user_id=p_user and status='suspended' and ends_at>v_now) then return 'unavailable'; end if;
 if exists(select 1 from public.club_memberships where user_id=p_user and status='active' and ends_at>v_now) then return 'already_active'; end if;
 select c.* into v_code from public.club_activation_codes c
 join public.club_distributors d on d.id=c.distributor_id
 where c.code_hash=p_hash and c.status='ready' and c.redeemed_by is null
 and d.enabled and (c.expires_at is null or c.expires_at>v_now)
 for update of c;
 if not found then return 'invalid'; end if;
 update public.club_activation_codes set status='redeemed',redeemed_by=p_user,redeemed_at=v_now where id=v_code.id;
 insert into public.club_memberships(user_id,code_id,status,starts_at,ends_at)
 values(p_user,v_code.id,'active',v_now,v_now+interval '12 months');
 insert into public.club_audit_logs(actor_id,event,subject_id) values(p_user,'pass_redeemed',v_code.id);
 return 'activated';
end $$;
revoke all on function public.club_redeem_code(uuid,text) from public,anon,authenticated;
grant execute on function public.club_redeem_code(uuid,text) to service_role;
commit;
