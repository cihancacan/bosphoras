-- Isolated CI only. Never run against a deployed Supabase database.
do $guard$
begin
 if current_database()<>'club_ci' or exists(select 1 from pg_namespace where nspname='auth') then
  raise exception 'Not a clean CI database';
 end if;
end;
$guard$;
create schema auth;
create table auth.users(id uuid primary key);
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
grant usage on schema public to anon,authenticated,service_role;
insert into auth.users(id)
select ('00000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid from generate_series(1,12) i;
