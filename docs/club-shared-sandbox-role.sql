begin;
create role club_sandbox_login nologin inherit nosuperuser nocreatedb nocreaterole noreplication nobypassrls connection limit 4;
grant club_sandbox_runtime to club_sandbox_login with inherit true, set false;
alter role club_sandbox_login set statement_timeout='10s';
alter role club_sandbox_login set lock_timeout='3s';
alter role club_sandbox_login set idle_in_transaction_session_timeout='10s';
commit;
