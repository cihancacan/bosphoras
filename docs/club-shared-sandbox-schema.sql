-- Shared Bosphoras project: isolated, private Club sandbox only.
-- No live Club tables, trigger, auth configuration, or sales gate are altered.
-- The runtime role is NOLOGIN. A separately reviewed least-privilege credential is needed to connect.
begin;
set local lock_timeout='2s';
set local statement_timeout='30s';
create schema club_sandbox;
create role club_sandbox_runtime nologin noinherit nosuperuser nocreatedb nocreaterole noreplication nobypassrls;
revoke all on schema club_sandbox from public,anon,authenticated,service_role;
grant usage on schema club_sandbox to club_sandbox_runtime;
create table club_sandbox.club_runtime_gate (
 id smallint primary key check(id=1),
 mode text not null default 'preview' check(mode='preview'),
 registration_open boolean not null default false check(not registration_open),
 supplier_benefit_verified boolean not null default false,
 tax_ready boolean not null default false,
 sales_open boolean not null default false
);
insert into club_sandbox.club_runtime_gate(id) values(1);
alter table club_sandbox.club_runtime_gate enable row level security;
create policy sandbox_gate_read on club_sandbox.club_runtime_gate for select to club_sandbox_runtime using (true);
revoke all on table club_sandbox.club_runtime_gate from public,anon,authenticated,service_role;
grant select on table club_sandbox.club_runtime_gate to club_sandbox_runtime;

-- Private copy of the existing reviewed sandbox definitions.
create table club_sandbox.club_profiles (
 user_id uuid primary key,
 member_number uuid not null unique default gen_random_uuid(),
 created_at timestamptz not null default now()
);
create table club_sandbox.club_distributors (
 id uuid primary key default gen_random_uuid(),
 slug text unique not null check (slug ~ '^[a-z0-9-]{1,60}$'),
 name text not null,
 enabled boolean not null default false,
 created_at timestamptz not null default now()
);
insert into club_sandbox.club_distributors(slug,name,enabled) values
 ('direct','Bosphoras',true),('groupon','Groupon',false),('club-employes','Club Employés',false);
create table club_sandbox.club_activation_batches (
 id uuid primary key default gen_random_uuid(),
 distributor_id uuid not null references club_sandbox.club_distributors(id),
 label text not null,
 created_at timestamptz not null default now(),
 unique(id,distributor_id)
);
create table club_sandbox.club_activation_codes (
 id uuid primary key default gen_random_uuid(),
 distributor_id uuid not null references club_sandbox.club_distributors(id),
 batch_id uuid,
 code_hash text not null unique check (code_hash ~ '^[a-f0-9]{64}$'),
 status text not null default 'pending' check(status in ('pending','ready','redeemed','revoked')),
 expires_at timestamptz,
 redeemed_by uuid references club_sandbox.club_profiles(user_id),
 redeemed_at timestamptz,
 created_at timestamptz not null default now(),
 foreign key(batch_id,distributor_id) references club_sandbox.club_activation_batches(id,distributor_id),
 check((redeemed_by is null) = (redeemed_at is null)),
 check(status <> 'redeemed' or redeemed_by is not null),
 check(status not in ('pending','ready') or redeemed_by is null)
);
create table club_sandbox.club_memberships (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references club_sandbox.club_profiles(user_id) on delete cascade,
 code_id uuid not null unique references club_sandbox.club_activation_codes(id),
 status text not null check(status in ('active','suspended','refunded','expired')),
 starts_at timestamptz not null,
 ends_at timestamptz not null check(ends_at > starts_at),
 created_at timestamptz not null default now()
);
create index club_memberships_user_idx on club_sandbox.club_memberships(user_id,ends_at desc);
create table club_sandbox.club_activation_attempts (
 user_id uuid not null references club_sandbox.club_profiles(user_id) on delete cascade,
 bucket timestamptz not null,
 attempts integer not null check(attempts > 0),
 primary key(user_id,bucket)
);
create table club_sandbox.club_audit_logs (
 id bigint generated always as identity primary key,
 actor_id uuid references club_sandbox.club_profiles(user_id) on delete set null,
 event text not null,
 subject_id uuid,
 created_at timestamptz not null default now()
);
do $$
declare t text;
begin
 foreach t in array array['club_profiles','club_distributors','club_activation_batches','club_activation_codes','club_memberships','club_activation_attempts','club_audit_logs'] loop
  execute format('alter table club_sandbox.%I enable row level security',t);
  execute format('revoke all on table club_sandbox.%I from public,anon,authenticated,service_role',t);
  execute format('grant select,insert,update on table club_sandbox.%I to club_sandbox_runtime',t);
 end loop;
end $$;
grant usage,select on sequence club_sandbox.club_audit_logs_id_seq to club_sandbox_runtime;

create function club_sandbox.club_redeem_code(p_user uuid,p_hash text)
returns text language plpgsql security invoker set search_path='' as $$
declare
 v_code club_sandbox.club_activation_codes%rowtype;
 v_attempts integer;
 v_now timestamptz:=now();
begin
 if not exists(select 1 from club_sandbox.club_runtime_gate where id=1 and sales_open) then return 'unavailable';end if;
 -- Serializes redemptions for the same member. The code row lock serializes across members.
 perform 1 from club_sandbox.club_profiles where user_id=p_user for update;
 if not found then return 'unavailable'; end if;
 insert into club_sandbox.club_activation_attempts(user_id,bucket,attempts)
 values(p_user,date_trunc('hour',v_now),1)
 on conflict(user_id,bucket) do update set attempts=club_sandbox.club_activation_attempts.attempts+1
 returning attempts into v_attempts;
 if v_attempts>5 then return 'rate_limited'; end if;
 if exists(select 1 from club_sandbox.club_memberships where user_id=p_user and status='suspended' and ends_at>v_now) then return 'unavailable'; end if;
 if exists(select 1 from club_sandbox.club_memberships where user_id=p_user and status='active' and ends_at>v_now) then return 'already_active'; end if;
 select c.* into v_code from club_sandbox.club_activation_codes c
 join club_sandbox.club_distributors d on d.id=c.distributor_id
 where c.code_hash=p_hash and c.status='ready' and c.redeemed_by is null
 and d.enabled and (c.expires_at is null or c.expires_at>v_now)
 for update of c;
 if not found then return 'invalid'; end if;
 update club_sandbox.club_activation_codes set status='redeemed',redeemed_by=p_user,redeemed_at=v_now where id=v_code.id;
 insert into club_sandbox.club_memberships(user_id,code_id,status,starts_at,ends_at)
 values(p_user,v_code.id,'active',v_now,v_now+interval '12 months');
 insert into club_sandbox.club_audit_logs(actor_id,event,subject_id) values(p_user,'pass_redeemed',v_code.id);
 return 'activated';
end $$;
revoke all on function club_sandbox.club_redeem_code(uuid,text) from public,anon,authenticated,service_role;
grant execute on function club_sandbox.club_redeem_code(uuid,text) to club_sandbox_runtime;

-- Private copy of the existing reviewed sandbox definitions.
alter table club_sandbox.club_activation_batches
 add column distribution_mode text not null default 'manual' check(distribution_mode in ('manual','wholesale')),
 add column negotiated_currency text check(negotiated_currency ~ '^[A-Z]{3}$'),
 add column negotiated_unit_price numeric(18,4) check(negotiated_unit_price>=0),
 add column released_at timestamptz,
 add column revoked_at timestamptz,
 add constraint club_batch_price_pair check((negotiated_currency is null)=(negotiated_unit_price is null));
create index club_codes_batch_status_idx on club_sandbox.club_activation_codes(batch_id,status);
create function club_sandbox.club_issue_batch(p_actor uuid,p_distributor uuid,p_label text,p_hashes text[],p_expires timestamptz,p_mode text,p_currency text,p_price numeric)
returns uuid language plpgsql security invoker set search_path='' as $fn$
declare v_batch uuid;
begin
 if p_hashes is null or cardinality(p_hashes) not between 1 and 10000 or p_label is null or length(p_label) not between 1 and 100 then raise exception 'Invalid batch'; end if;
 if not exists(select 1 from club_sandbox.club_distributors where id=p_distributor) then raise exception 'Invalid distributor'; end if;
 if p_mode is null or p_mode not in ('manual','wholesale') or (p_currency is null)<>(p_price is null) or (p_mode='wholesale' and p_price is null) then raise exception 'Invalid commercial terms'; end if;
 insert into club_sandbox.club_activation_batches(distributor_id,label,distribution_mode,negotiated_currency,negotiated_unit_price)
 values(p_distributor,p_label,p_mode,p_currency,p_price) returning id into v_batch;
 insert into club_sandbox.club_activation_codes(distributor_id,batch_id,code_hash,status,expires_at)
 select p_distributor,v_batch,h,'pending',p_expires from unnest(p_hashes) as t(h);
 insert into club_sandbox.club_audit_logs(actor_id,event,subject_id) values(p_actor,'batch_issued',v_batch);
 return v_batch;
end;
$fn$;
revoke all on function club_sandbox.club_issue_batch(uuid,uuid,text,text[],timestamptz,text,text,numeric) from public,anon,authenticated,service_role;
grant execute on function club_sandbox.club_issue_batch(uuid,uuid,text,text[],timestamptz,text,text,numeric) to club_sandbox_runtime;
create function club_sandbox.club_admin_action(p_actor uuid,p_action text,p_id uuid)
returns boolean language plpgsql security invoker set search_path='' as $fn$
declare n integer; v_batch club_sandbox.club_activation_batches%rowtype;
begin
 if p_action in ('batch_release','batch_revoke') then
  select * into v_batch from club_sandbox.club_activation_batches where id=p_id for update;
  if not found or v_batch.revoked_at is not null then return false; end if;
  if p_action='batch_release' then
   if v_batch.distribution_mode<>'wholesale' or v_batch.released_at is not null or not exists(select 1 from club_sandbox.club_distributors where id=v_batch.distributor_id and enabled) then return false;end if;
   update club_sandbox.club_activation_codes set status='ready' where batch_id=p_id and status='pending' and redeemed_by is null and (expires_at is null or expires_at>now());
   get diagnostics n=row_count;
   if n=0 then return false;end if;
   update club_sandbox.club_activation_batches set released_at=now() where id=p_id;
  else
   update club_sandbox.club_activation_codes set status='revoked' where batch_id=p_id and status in ('pending','ready') and redeemed_by is null;
   update club_sandbox.club_activation_batches set revoked_at=now() where id=p_id;
  end if;
  insert into club_sandbox.club_audit_logs(actor_id,event,subject_id) values(p_actor,p_action,p_id);
  return true;
 elsif p_action='code_ready' then
 -- Wholesale codes require explicit batch release, never individual premature approval.
 update club_sandbox.club_activation_codes c set status='ready'
 where c.id=p_id and c.status='pending' and c.redeemed_by is null and (c.expires_at is null or c.expires_at>now())
 and (c.batch_id is null or exists(select 1 from club_sandbox.club_activation_batches b where b.id=c.batch_id and b.distribution_mode='manual' and b.revoked_at is null));
 elsif p_action='code_revoke' then
 update club_sandbox.club_activation_codes set status='revoked' where id=p_id and status in ('pending','ready') and redeemed_by is null;
 elsif p_action='membership_suspend' then
 update club_sandbox.club_memberships set status='suspended' where id=p_id and status='active' and ends_at>now();
 elsif p_action='distributor_enable' then
 update club_sandbox.club_distributors set enabled=true where id=p_id and not enabled;
 elsif p_action='distributor_disable' then
 update club_sandbox.club_distributors set enabled=false where id=p_id and enabled;
 else return false;
 end if;
 get diagnostics n=row_count;
 if n<>1 then return false; end if;
 insert into club_sandbox.club_audit_logs(actor_id,event,subject_id) values(p_actor,p_action,p_id);
 return true;
end;
$fn$;
revoke all on function club_sandbox.club_admin_action(uuid,text,uuid) from public,anon,authenticated,service_role;
grant execute on function club_sandbox.club_admin_action(uuid,text,uuid) to club_sandbox_runtime;
create function club_sandbox.club_batch_summary()
returns table(id uuid,label text,distributor_id uuid,created_at timestamptz,distribution_mode text,negotiated_currency text,negotiated_unit_price numeric,released_at timestamptz,revoked_at timestamptz,total bigint,pending bigint,ready bigint,redeemed bigint,revoked bigint,expired bigint)
language sql stable security invoker set search_path='' as $fn$
 select b.id,b.label,b.distributor_id,b.created_at,b.distribution_mode,b.negotiated_currency,b.negotiated_unit_price,b.released_at,b.revoked_at,
 count(c.id),count(c.id) filter(where c.status='pending' and (c.expires_at is null or c.expires_at>now())),count(c.id) filter(where c.status='ready' and (c.expires_at is null or c.expires_at>now())),
 count(c.id) filter(where c.status='redeemed'),count(c.id) filter(where c.status='revoked'),count(c.id) filter(where c.status in ('pending','ready') and c.expires_at<=now())
 from (select * from club_sandbox.club_activation_batches order by created_at desc limit 100) b left join club_sandbox.club_activation_codes c on c.batch_id=b.id
 group by b.id,b.label,b.distributor_id,b.created_at,b.distribution_mode,b.negotiated_currency,b.negotiated_unit_price,b.released_at,b.revoked_at
 order by b.created_at desc
$fn$;
revoke all on function club_sandbox.club_batch_summary() from public,anon,authenticated,service_role;
grant execute on function club_sandbox.club_batch_summary() to club_sandbox_runtime;
create function club_sandbox.club_add_distributor(p_actor uuid,p_slug text,p_name text)
returns uuid language plpgsql security invoker set search_path='' as $fn$
declare v_id uuid;
begin
 if p_slug is null or p_slug !~ '^[a-z0-9-]{1,60}$' or p_name is null or length(p_name) not between 1 and 100 then raise exception 'Invalid distributor';end if;
 insert into club_sandbox.club_distributors(slug,name,enabled) values(p_slug,p_name,false) returning id into v_id;
 insert into club_sandbox.club_audit_logs(actor_id,event,subject_id) values(p_actor,'distributor_created',v_id);
 return v_id;
end;
$fn$;
revoke all on function club_sandbox.club_add_distributor(uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function club_sandbox.club_add_distributor(uuid,text,text) to club_sandbox_runtime;

-- Private copy of the existing reviewed sandbox definitions.
create table club_sandbox.club_payments (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references club_sandbox.club_profiles(user_id),
 amount_minor integer not null check(amount_minor>0),
 currency text not null check(currency in ('usd','eur','gbp','try','aed','sar','qar','cad','chf')),
 locale text not null check(locale in ('fr','en','tr','ar','ru','de','es','it','pt','zh')),
 return_origin text not null check(return_origin ~ '^https://[-a-z0-9]+[.]vercel[.]app$'),
 state text not null default 'pending' check(state in ('pending','paid','expired','review','refunded','partial_refund')),
 stripe_session_id text unique,
 stripe_payment_intent text unique,
 refunded_minor integer not null default 0 check(refunded_minor>=0 and refunded_minor<=amount_minor),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table club_sandbox.club_payments enable row level security;
revoke all on table club_sandbox.club_payments from public,anon,authenticated,service_role;
grant select,insert,update on table club_sandbox.club_payments to club_sandbox_runtime;
create unique index club_one_pending_payment on club_sandbox.club_payments(user_id) where state='pending';
alter table club_sandbox.club_memberships alter column code_id drop not null;
alter table club_sandbox.club_memberships add column payment_id uuid unique references club_sandbox.club_payments(id);
alter table club_sandbox.club_memberships add constraint club_membership_source check((code_id is null)<>(payment_id is null));
create function club_sandbox.club_begin_checkout(p_user uuid,p_amount integer,p_currency text,p_locale text,p_origin text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare o club_sandbox.club_payments%rowtype;
begin
 if not exists(select 1 from club_sandbox.club_runtime_gate where id=1 and sales_open) then return jsonb_build_object('error','disabled');end if;
 perform 1 from club_sandbox.club_profiles where user_id=p_user for update;
 if not found then return jsonb_build_object('error','unavailable');end if;
 if exists(select 1 from club_sandbox.club_memberships where user_id=p_user and status in ('active','suspended') and ends_at>now()) then return jsonb_build_object('error','already_active');end if;
 if exists(select 1 from club_sandbox.club_payments where user_id=p_user and state in ('review','partial_refund')) then return jsonb_build_object('error','review');end if;
 select * into o from club_sandbox.club_payments where user_id=p_user and state='pending';
 if found then
  if o.amount_minor<>p_amount or o.currency<>p_currency then return jsonb_build_object('error','pending_other_price');end if;
  return to_jsonb(o);
 end if;
 insert into club_sandbox.club_payments(user_id,amount_minor,currency,locale,return_origin) values(p_user,p_amount,p_currency,p_locale,p_origin) returning * into o;
 return to_jsonb(o);
end $$;
create function club_sandbox.club_payment_event(p_order uuid,p_kind text,p_amount integer,p_currency text,p_session text,p_intent text,p_refunded integer)
returns text language plpgsql security invoker set search_path='' as $$
declare o club_sandbox.club_payments%rowtype; v_user uuid; v_now timestamptz:=now();
begin
 select user_id into v_user from club_sandbox.club_payments where id=p_order;
 if not found then return 'unknown';end if;
 perform 1 from club_sandbox.club_profiles where user_id=v_user for update;
 select * into o from club_sandbox.club_payments where id=p_order for update;
 if o.amount_minor<>p_amount or o.currency<>p_currency then return 'mismatch';end if;
 if (o.stripe_session_id is not null and p_session is not null and o.stripe_session_id<>p_session) or (o.stripe_payment_intent is not null and p_intent is not null and o.stripe_payment_intent<>p_intent) then return 'mismatch';end if;
 if p_kind='attach' then
  if p_session is null then return 'mismatch';end if;
  update club_sandbox.club_payments set stripe_session_id=coalesce(stripe_session_id,p_session),updated_at=v_now where id=p_order;
  return o.state;
 elsif p_kind='expired' then
  if o.state='pending' then update club_sandbox.club_payments set state='expired',stripe_session_id=coalesce(stripe_session_id,p_session),updated_at=v_now where id=p_order;end if;
  return 'ok';
 elsif p_kind='paid' then
  if p_session is null or p_intent is null then return 'mismatch';end if;
  if o.state in ('paid','refunded','partial_refund','review') then return 'ok';end if;
  if exists(select 1 from club_sandbox.club_memberships where user_id=o.user_id and status in ('active','suspended') and ends_at>v_now) or o.state<>'pending' then
   update club_sandbox.club_payments set state='review',stripe_session_id=p_session,stripe_payment_intent=p_intent,updated_at=v_now where id=p_order;
   insert into club_sandbox.club_audit_logs(actor_id,event,subject_id) values(o.user_id,'payment_requires_review',p_order);
   return 'ok';
  end if;
  update club_sandbox.club_payments set state='paid',stripe_session_id=p_session,stripe_payment_intent=p_intent,updated_at=v_now where id=p_order;
  insert into club_sandbox.club_memberships(user_id,payment_id,status,starts_at,ends_at) values(o.user_id,p_order,'active',v_now,v_now+interval '12 months');
  insert into club_sandbox.club_audit_logs(actor_id,event,subject_id) values(o.user_id,'stripe_membership_activated',p_order);
  return 'ok';
 elsif p_kind='refund' then
  if p_intent is null or p_refunded<=0 or p_refunded>o.amount_minor then return 'mismatch';end if;
  if p_refunded<=o.refunded_minor then return 'ok';end if;
  update club_sandbox.club_payments set stripe_payment_intent=p_intent,refunded_minor=p_refunded,state=case when p_refunded=o.amount_minor then 'refunded' else 'partial_refund' end,updated_at=v_now where id=p_order;
  update club_sandbox.club_memberships set status=case when p_refunded=o.amount_minor then 'refunded' else 'suspended' end where payment_id=p_order;
  insert into club_sandbox.club_audit_logs(actor_id,event,subject_id) values(o.user_id,'stripe_refund_received',p_order);
  return 'ok';
 end if;
 return 'mismatch';
end $$;
revoke all on function club_sandbox.club_begin_checkout(uuid,integer,text,text,text) from public,anon,authenticated,service_role;
grant execute on function club_sandbox.club_begin_checkout(uuid,integer,text,text,text) to club_sandbox_runtime;
revoke all on function club_sandbox.club_payment_event(uuid,text,integer,text,text,text,integer) from public,anon,authenticated,service_role;
grant execute on function club_sandbox.club_payment_event(uuid,text,integer,text,text,text,integer) to club_sandbox_runtime;
create or replace function club_sandbox.club_redeem_code(p_user uuid,p_hash text)
returns text language plpgsql security invoker set search_path='' as $$
declare
 v_code club_sandbox.club_activation_codes%rowtype;
 v_attempts integer;
 v_now timestamptz:=now();
begin
 if not exists(select 1 from club_sandbox.club_runtime_gate where id=1 and sales_open) then return 'unavailable';end if;
 -- Serializes redemptions for the same member. The code row lock serializes across members.
 perform 1 from club_sandbox.club_profiles where user_id=p_user for update;
 if not found then return 'unavailable'; end if;
 if exists(select 1 from club_sandbox.club_payments where user_id=p_user and state in ('pending','review','partial_refund')) then return 'unavailable';end if;
 insert into club_sandbox.club_activation_attempts(user_id,bucket,attempts)
 values(p_user,date_trunc('hour',v_now),1)
 on conflict(user_id,bucket) do update set attempts=club_sandbox.club_activation_attempts.attempts+1
 returning attempts into v_attempts;
 if v_attempts>5 then return 'rate_limited'; end if;
 if exists(select 1 from club_sandbox.club_memberships where user_id=p_user and status='suspended' and ends_at>v_now) then return 'unavailable'; end if;
 if exists(select 1 from club_sandbox.club_memberships where user_id=p_user and status='active' and ends_at>v_now) then return 'already_active'; end if;
 select c.* into v_code from club_sandbox.club_activation_codes c
 join club_sandbox.club_distributors d on d.id=c.distributor_id
 where c.code_hash=p_hash and c.status='ready' and c.redeemed_by is null
 and d.enabled and (c.expires_at is null or c.expires_at>v_now)
 for update of c;
 if not found then return 'invalid'; end if;
 update club_sandbox.club_activation_codes set status='redeemed',redeemed_by=p_user,redeemed_at=v_now where id=v_code.id;
 insert into club_sandbox.club_memberships(user_id,code_id,status,starts_at,ends_at)
 values(p_user,v_code.id,'active',v_now,v_now+interval '12 months');
 insert into club_sandbox.club_audit_logs(actor_id,event,subject_id) values(p_user,'pass_redeemed',v_code.id);
 return 'activated';
end $$;
revoke all on function club_sandbox.club_redeem_code(uuid,text) from public,anon,authenticated,service_role;
grant execute on function club_sandbox.club_redeem_code(uuid,text) to club_sandbox_runtime;
create function club_sandbox.club_payment_summary()
returns table(currency text,confirmed_minor bigint,refund_minor bigint,net_minor bigint,pending_minor bigint,pending_count bigint,review_count bigint)
language sql stable security invoker set search_path='' as $report$
 select p.currency,
 coalesce(sum(p.amount_minor) filter(where p.state in ('paid','review','refunded','partial_refund') and p.stripe_payment_intent is not null),0),
 coalesce(sum(p.refunded_minor),0),
 coalesce(sum(p.amount_minor) filter(where p.state in ('paid','review','refunded','partial_refund') and p.stripe_payment_intent is not null),0)-coalesce(sum(p.refunded_minor),0),
 coalesce(sum(p.amount_minor) filter(where p.state='pending'),0),
 count(*) filter(where p.state='pending'),count(*) filter(where p.state in ('review','partial_refund'))
 from club_sandbox.club_payments p group by p.currency order by p.currency
$report$;
revoke all on function club_sandbox.club_payment_summary() from public,anon,authenticated,service_role;
grant execute on function club_sandbox.club_payment_summary() to club_sandbox_runtime;

-- Defense in depth: only the private runtime role can access sandbox tables.
do $policies$
declare t text;
begin
 foreach t in array array['club_profiles','club_distributors','club_activation_batches','club_activation_codes','club_memberships','club_activation_attempts','club_audit_logs','club_payments'] loop
  execute format('create policy sandbox_runtime_only on club_sandbox.%I for all to club_sandbox_runtime using (true) with check (true)',t);
 end loop;
end $policies$;
revoke all on all tables in schema club_sandbox from public,anon,authenticated,service_role;
revoke all on all sequences in schema club_sandbox from public,anon,authenticated,service_role;
revoke all on all functions in schema club_sandbox from public,anon,authenticated,service_role;
commit;
