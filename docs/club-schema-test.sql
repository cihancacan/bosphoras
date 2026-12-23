-- Bosphoras Club phase 2. Review and run ONLY on a dedicated test Supabase project.
-- Never apply this draft to the existing Bosphoras Property Desk production database.
begin;
create table public.club_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 member_number uuid not null unique default gen_random_uuid(),
 created_at timestamptz not null default now()
);
create table public.club_distributors (
 id uuid primary key default gen_random_uuid(),
 slug text unique not null check (slug ~ '^[a-z0-9-]{1,60}$'),
 name text not null,
 enabled boolean not null default false,
 created_at timestamptz not null default now()
);
insert into public.club_distributors(slug,name,enabled) values
 ('direct','Bosphoras',true),('groupon','Groupon',false),('club-employes','Club Employés',false);
create table public.club_activation_batches (
 id uuid primary key default gen_random_uuid(),
 distributor_id uuid not null references public.club_distributors(id),
 label text not null,
 created_at timestamptz not null default now(),
 unique(id,distributor_id)
);
create table public.club_activation_codes (
 id uuid primary key default gen_random_uuid(),
 distributor_id uuid not null references public.club_distributors(id),
 batch_id uuid,
 code_hash text not null unique check (code_hash ~ '^[a-f0-9]{64}$'),
 status text not null default 'pending' check(status in ('pending','ready','redeemed','revoked')),
 expires_at timestamptz,
 redeemed_by uuid references public.club_profiles(user_id),
 redeemed_at timestamptz,
 created_at timestamptz not null default now(),
 foreign key(batch_id,distributor_id) references public.club_activation_batches(id,distributor_id),
 check((redeemed_by is null) = (redeemed_at is null)),
 check(status <> 'redeemed' or redeemed_by is not null),
 check(status not in ('pending','ready') or redeemed_by is null)
);
create table public.club_memberships (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.club_profiles(user_id) on delete cascade,
 code_id uuid not null unique references public.club_activation_codes(id),
 status text not null check(status in ('active','suspended','refunded','expired')),
 starts_at timestamptz not null,
 ends_at timestamptz not null check(ends_at > starts_at),
 created_at timestamptz not null default now()
);
create index club_memberships_user_idx on public.club_memberships(user_id,ends_at desc);
create table public.club_activation_attempts (
 user_id uuid not null references public.club_profiles(user_id) on delete cascade,
 bucket timestamptz not null,
 attempts integer not null check(attempts > 0),
 primary key(user_id,bucket)
);
create table public.club_audit_logs (
 id bigint generated always as identity primary key,
 actor_id uuid references public.club_profiles(user_id) on delete set null,
 event text not null,
 subject_id uuid,
 created_at timestamptz not null default now()
);
-- No member-facing Data API access. Server checks auth.getUser before using these privileges.
do $$
declare t text;
begin
 foreach t in array array['club_profiles','club_distributors','club_activation_batches','club_activation_codes','club_memberships','club_activation_attempts','club_audit_logs'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on table public.%I from public, anon, authenticated',t);
  execute format('grant select,insert,update,delete on table public.%I to service_role',t);
 end loop;
end $$;
grant usage,select on sequence public.club_audit_logs_id_seq to service_role;

create function public.club_redeem_code(p_user uuid,p_hash text)
returns text language plpgsql security invoker set search_path='' as $$
declare
 v_code public.club_activation_codes%rowtype;
 v_attempts integer;
 v_now timestamptz:=now();
begin
 -- Serializes redemptions for the same member. The code row lock serializes across members.
 perform 1 from public.club_profiles where user_id=p_user for update;
 if not found then return 'unavailable'; end if;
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
