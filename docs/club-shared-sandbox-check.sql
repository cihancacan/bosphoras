-- Synthetic transaction only; no Stripe calls or live changes. Rolls back all changes, including the temporary role grant.
begin;
set local statement_timeout='15s';
do $$ begin
 if club_sandbox.club_begin_checkout('10000000-0000-4000-8000-000000000001',8900,'eur','fr','https://bosphoras-sandbox-test.vercel.app')->>'error' is distinct from 'disabled' then raise exception 'Closed sandbox gate failed';end if;
end $$;
update club_sandbox.club_runtime_gate set sales_open=true where id=1;
grant club_sandbox_runtime to postgres with set true, inherit false;
set local role club_sandbox_runtime;
do $test$
declare u uuid:='10000000-0000-4000-8000-000000000001'; x jsonb; order_id uuid; result text; n integer;
begin
 insert into club_sandbox.club_profiles(user_id) values(u);
 x:=club_sandbox.club_begin_checkout(u,8900,'eur','fr','https://bosphoras-sandbox-test.vercel.app');
 -- Test pending checkout reuse and amount checks.
 order_id:=(x->>'id')::uuid;
 if order_id is null then raise exception 'No order: %',x;end if;
 if (club_sandbox.club_begin_checkout(u,8900,'eur','fr','https://bosphoras-sandbox-test.vercel.app')->>'id')::uuid is distinct from order_id then raise exception 'Checkout not reused';end if;
 if club_sandbox.club_begin_checkout(u,9900,'eur','fr','https://bosphoras-sandbox-test.vercel.app')->>'error' is distinct from 'pending_other_price' then raise exception 'Unexpected price acceptance';end if;
 result:=club_sandbox.club_payment_event(order_id,'paid',8901,'eur','cs_test_synthetic','pi_test_synthetic',0);
 if result is distinct from 'mismatch' then raise exception 'Amount mismatch accepted';end if;
 result:=club_sandbox.club_payment_event(order_id,'paid',8900,'eur','cs_test_synthetic','pi_test_synthetic',0);
 if result is distinct from 'ok' then raise exception 'Payment activation failed';end if;
 result:=club_sandbox.club_payment_event(order_id,'paid',8900,'eur','cs_test_synthetic','pi_test_synthetic',0);
 if result is distinct from 'ok' then raise exception 'Webhook replay failed';end if;
 select count(*) into n from club_sandbox.club_memberships where user_id=u and status='active' and ends_at=starts_at+interval '12 months';
 if n<>1 then raise exception 'Duplicate or invalid membership: %',n;end if;
 if club_sandbox.club_begin_checkout(u,8900,'eur','fr','https://bosphoras-sandbox-test.vercel.app')->>'error' is distinct from 'already_active' then raise exception 'Duplicate annual sale allowed';end if;
 result:=club_sandbox.club_payment_event(order_id,'refund',8900,'eur',null,'pi_test_synthetic',1000);
 if result is distinct from 'ok' or not exists(select 1 from club_sandbox.club_memberships where user_id=u and status='suspended') then raise exception 'Partial refund failed';end if;
 result:=club_sandbox.club_payment_event(order_id,'refund',8900,'eur',null,'pi_test_synthetic',8900);
 if result is distinct from 'ok' or not exists(select 1 from club_sandbox.club_memberships where user_id=u and status='refunded') then raise exception 'Full refund failed';end if;
end $test$;
reset role;
rollback;
