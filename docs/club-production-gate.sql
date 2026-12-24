-- Bosphoras Club production cutover preparation. Reviewed only for project udbzytlmcnljlegmolcx.
-- All new public registration and sales remain disabled. Existing auth branches preserved.
begin;
do $guard$
begin
 if exists(select 1 from public.club_profiles) or exists(select 1 from public.club_payments) or exists(select 1 from public.club_activation_codes) or exists(select 1 from public.club_memberships) then
  raise exception 'Club pilot contains data; isolate before production cutover';
 end if;
end $guard$;
alter table public.club_profiles add column account_origin text not null default 'preview' check(account_origin in ('preview','production'));
create table public.club_runtime_gate(
 id smallint primary key check(id=1),
 mode text not null default 'production' check(mode in ('preview','production')),
 registration_open boolean not null default false,
 supplier_benefit_verified boolean not null default false,
 tax_ready boolean not null default false,
 sales_open boolean not null default false,
 check(not registration_open or mode='production'),
 check(not sales_open or (mode='production' and registration_open and supplier_benefit_verified and tax_ready))
);
insert into public.club_runtime_gate(id,mode) values(1,'production');
alter table public.club_runtime_gate enable row level security;
revoke all on public.club_runtime_gate from public,anon,authenticated,service_role;
grant select on public.club_runtime_gate to service_role;
alter table public.club_payments drop constraint club_payments_return_origin_check;
alter table public.club_payments add constraint club_payments_return_origin_check check(return_origin='https://www.bosphoras.com' or return_origin ~ '^https://[-a-z0-9]+[.]vercel[.]app$');
create function public.club_guard_new_payment()
returns trigger language plpgsql security invoker set search_path='' as $guard$
declare g public.club_runtime_gate%rowtype; scope text;
begin
 select * into g from public.club_runtime_gate where id=1;
 if not found then raise exception 'Club gate missing';end if;
 select account_origin into scope from public.club_profiles where user_id=new.user_id;
 if new.return_origin='https://www.bosphoras.com' then
  if g.mode<>'production' or not g.sales_open or scope is distinct from 'production' then raise exception 'Club sales closed';end if;
 else
  if g.mode<>'preview' or scope is distinct from 'preview' then raise exception 'Club preview closed'; end if;
 end if;
 return new;
end $guard$;
revoke all on function public.club_guard_new_payment() from public,anon,authenticated;
grant execute on function public.club_guard_new_payment() to service_role;
create trigger club_guard_new_payment before insert on public.club_payments for each row execute function public.club_guard_new_payment();
-- Preserve the installed trigger byte-for-byte except for the new, closed-by-default Club branch.
-- The live function may contain private configuration; never copy its full definition into Git.
do $migration$
declare definition text; marker text:='  -- Public registration can obtain ONLY'; addition text:=$source$
  -- Club registration grants no Property Desk or investment role.
  if v_investment_source='bosphoras_club_v1' then
    if not exists(select 1 from public.club_runtime_gate where id=1 and mode='production' and registration_open) then
      raise exception 'Club registration is not open';
    end if;
    insert into public.club_profiles(user_id,account_origin) values(new.id,'production');
    return new;
  end if;

$source$;
begin
 select pg_get_functiondef('public.handle_new_portal_user()'::regprocedure) into definition;
 if definition is null or strpos(definition,marker)=0 or strpos(definition,'bosphoras_club_v1')<>0 or
    length(definition)-length(replace(definition,marker,''))<>length(marker) then
   raise exception 'Unexpected portal signup trigger; stop migration';
 end if;
 execute replace(definition,marker,addition||marker);
end $migration$;
commit;
