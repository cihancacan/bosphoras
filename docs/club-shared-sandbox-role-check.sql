-- Run as postgres only, transaction rolled back; no permanent role membership or profile.
begin;
set local statement_timeout='15s';
grant club_sandbox_login to postgres with set true, inherit false;
set local role club_sandbox_login;
do $test$
begin
 if (select mode from club_sandbox.club_runtime_gate) is distinct from 'preview' then raise exception 'sandbox connection invalid'; end if;
 if (select sales_open from club_sandbox.club_runtime_gate) is distinct from false then raise exception 'sandbox sales gate open'; end if;
 if has_schema_privilege(current_user,'club_sandbox','CREATE') then raise exception 'sandbox role may create schema objects';end if;
 if has_table_privilege(current_user,'club_sandbox.club_runtime_gate','UPDATE') then raise exception 'sandbox may open its own gate';end if;
 if has_table_privilege(current_user,'public.club_memberships','SELECT,INSERT,UPDATE,DELETE') or has_table_privilege(current_user,'public.club_payments','SELECT,INSERT,UPDATE,DELETE') then raise exception 'production access granted';end if;
 insert into club_sandbox.club_profiles(user_id) values('10000000-0000-4000-8000-000000000009') on conflict do nothing;
 if not exists(select from club_sandbox.club_profiles where user_id='10000000-0000-4000-8000-000000000009') then raise exception 'sandbox write failed';end if;
end $test$;
reset role;
rollback;
