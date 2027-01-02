-- Hotel Sandbox only. No personal data, raw payment IDs or SDK credentials.
create table club_sandbox.hotel_booking_attempts (
 id text primary key check (id ~ '^[0-9a-f]{32}$'),
 payment_fingerprint text not null unique check (payment_fingerprint ~ '^[0-9a-f]{64}$'),
 state text not null default 'prepared' check (state in ('prepared','claimed','confirmed','cancelled')),
 expires_at timestamptz not null,
 created_at timestamptz not null default now(),
 claimed_at timestamptz,
 booking_reference text check (booking_reference ~ '^[A-Za-z0-9_-]{1,128}$'),
 check ((state='prepared' and claimed_at is null and booking_reference is null) or
        (state='claimed' and claimed_at is not null and booking_reference is null) or
        (state in ('confirmed','cancelled') and claimed_at is not null and booking_reference is not null))
);
alter table club_sandbox.hotel_booking_attempts enable row level security;
revoke all on club_sandbox.hotel_booking_attempts from public,anon,authenticated,service_role;
grant select, insert(id,payment_fingerprint,expires_at), update(state,claimed_at,booking_reference) on club_sandbox.hotel_booking_attempts to club_sandbox_runtime;
create policy hotel_attempt_runtime on club_sandbox.hotel_booking_attempts to club_sandbox_runtime using (true) with check (true);
create function club_sandbox.hotel_booking_prepare(p_id text,p_fingerprint text,p_expires timestamptz)
 returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if p_expires is null or p_expires<=now() or p_expires>now()+interval '16 minutes' then return false; end if;
 insert into club_sandbox.hotel_booking_attempts(id,payment_fingerprint,expires_at) values(p_id,p_fingerprint,p_expires) on conflict do nothing;
 return found;
end; $$;
create function club_sandbox.hotel_booking_claim(p_id text,p_fingerprint text)
 returns boolean language plpgsql security invoker set search_path='' as $$
begin
 update club_sandbox.hotel_booking_attempts set state='claimed',claimed_at=now()
 where id=p_id and payment_fingerprint=p_fingerprint and state='prepared' and expires_at>now();
 return found;
end; $$;
create function club_sandbox.hotel_booking_observe(p_id text,p_state text,p_reference text)
 returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if p_state is null or p_state not in ('confirmed','cancelled') or p_reference is null then return false; end if;
 update club_sandbox.hotel_booking_attempts set state=p_state,booking_reference=p_reference
 where id=p_id and state in ('claimed','confirmed','cancelled')
 and (state<>'cancelled' or p_state='cancelled') and (booking_reference is null or booking_reference=p_reference);
 return found;
end; $$;
revoke all on function club_sandbox.hotel_booking_prepare(text,text,timestamptz),club_sandbox.hotel_booking_claim(text,text),club_sandbox.hotel_booking_observe(text,text,text) from public,anon,authenticated,service_role;
grant execute on function club_sandbox.hotel_booking_prepare(text,text,timestamptz),club_sandbox.hotel_booking_claim(text,text),club_sandbox.hotel_booking_observe(text,text,text) to club_sandbox_runtime;