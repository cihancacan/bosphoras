-- Synthetic fixtures only. No network requests, no live Stripe events.
insert into public.club_profiles(user_id) select id from auth.users;
do $acl$
declare t text; r text;
begin
 foreach t in array array['club_profiles','club_distributors','club_activation_batches','club_activation_codes','club_memberships','club_activation_attempts','club_audit_logs','club_payments'] loop
  if not (select relrowsecurity from pg_class where oid=('public.'||t)::regclass) then raise exception 'RLS missing: %',t; end if;
  foreach r in array array['anon','authenticated'] loop
   if has_table_privilege(r,'public.'||t,'SELECT') or has_table_privilege(r,'public.'||t,'INSERT') or has_table_privilege(r,'public.'||t,'UPDATE') or has_table_privilege(r,'public.'||t,'DELETE') then raise exception 'Unexpected % access to %',r,t;end if;
  end loop;
 end loop;
 foreach r in array array['anon','authenticated'] loop
  if has_function_privilege(r,'public.club_redeem_code(uuid,text)','EXECUTE') or has_function_privilege(r,'public.club_issue_batch(uuid,uuid,text,text[],timestamptz,text,text,numeric)','EXECUTE') or has_function_privilege(r,'public.club_admin_action(uuid,text,uuid)','EXECUTE') or has_function_privilege(r,'public.club_payment_event(uuid,text,integer,text,text,text,integer)','EXECUTE') or has_function_privilege(r,'public.club_begin_checkout(uuid,integer,text,text,text)','EXECUTE') or has_function_privilege(r,'public.club_batch_summary()','EXECUTE') or has_function_privilege(r,'public.club_add_distributor(uuid,text,text)','EXECUTE') or has_function_privilege(r,'public.club_payment_summary()','EXECUTE') then raise exception 'Unexpected RPC access: %',r;end if;
 end loop;
end;
$acl$;
set role service_role;
do $scenario$
declare
 actor uuid:='00000000-0000-4000-8000-000000000001';
 u2 uuid:='00000000-0000-4000-8000-000000000002';
 u3 uuid:='00000000-0000-4000-8000-000000000003';
 u4 uuid:='00000000-0000-4000-8000-000000000004';
 u5 uuid:='00000000-0000-4000-8000-000000000005';
 u6 uuid:='00000000-0000-4000-8000-000000000006';
 d uuid; b uuid; b2 uuid; c uuid; order_id uuid; n bigint; j jsonb; i integer;
 h1 text:=md5('fixture-1')||md5('other-1');
 h2 text:=md5('fixture-2')||md5('other-2');
begin
 d:=public.club_add_distributor(actor,'ci-partner','CI partner');
 if not public.club_admin_action(actor,'distributor_enable',d) then raise exception 'enable failed';end if;
 b:=public.club_issue_batch(actor,d,'10k fixture batch',array(select md5('fixture-'||g.n)||md5('other-'||g.n) from generate_series(1,10000) as g(n)),null,'wholesale','EUR',30);
 select total into n from public.club_batch_summary() where id=b;
 if n<>10000 then raise exception 'batch count %',n;end if;
 select id into c from public.club_activation_codes where code_hash=h1;
 if public.club_admin_action(actor,'code_ready',c) then raise exception 'premature individual approval';end if;
 if public.club_redeem_code(u2,h1)<>'invalid' then raise exception 'pending redeemed';end if;
 if not public.club_admin_action(actor,'batch_release',b) then raise exception 'release failed';end if;
 if public.club_admin_action(actor,'batch_release',b) then raise exception 'duplicate release';end if;
 if public.club_redeem_code(u2,h1)<>'activated' then raise exception 'valid code failed';end if;
 if public.club_redeem_code(u3,h1)<>'invalid' then raise exception 'reused code';end if;
 if public.club_redeem_code(u2,h2)<>'already_active' then raise exception 'duplicate membership';end if;
 if not exists(select 1 from public.club_memberships where user_id=u2 and ends_at=starts_at+interval '12 months') then raise exception 'wrong term';end if;
 if not public.club_admin_action(actor,'batch_revoke',b) then raise exception 'revoke failed';end if;
 if public.club_redeem_code(u3,h2)<>'invalid' then raise exception 'revoked code redeemed';end if;
 if not exists(select 1 from public.club_memberships where user_id=u2 and status='active') then raise exception 'revoked batch invalidated sold membership';end if;
 if not exists(select 1 from public.club_batch_summary() where id=b and total=10000 and redeemed=1 and revoked=9999) then raise exception 'batch reconciliation failed';end if;
 b2:=public.club_issue_batch(actor,d,'Expired',array[repeat('a',64)],now()-interval '1 day','manual',null,null);
 if public.club_redeem_code(u3,repeat('a',64))<>'invalid' then raise exception 'expired code redeemed';end if;
 for i in 1..5 loop
  if public.club_redeem_code(u4,repeat('f',64))<>'invalid' then raise exception 'unexpected limit';end if;
 end loop;
 if public.club_redeem_code(u4,repeat('f',64))<>'rate_limited' then raise exception 'rate limit failed';end if;
 j:=public.club_begin_checkout(u5,8900,'eur','fr','https://ci-fixture.vercel.app');order_id:=(j->>'id')::uuid;
 if order_id is null then raise exception 'checkout failed';end if;
 j:=public.club_begin_checkout(u5,8900,'eur','en','https://other-ci.vercel.app');
 if (j->>'id')::uuid<>order_id or j->>'locale'<>'fr' then raise exception 'unstable checkout retry';end if;
 if public.club_payment_event(order_id,'paid',8999,'eur','cs_test_fixture','pi_fixture',0)<>'mismatch' then raise exception 'wrong price accepted';end if;
 if public.club_payment_event(order_id,'paid',8900,'eur','cs_test_fixture','pi_fixture',0)<>'ok' then raise exception 'paid transition failed';end if;
 if public.club_payment_event(order_id,'paid',8900,'eur','cs_test_fixture','pi_fixture',0)<>'ok' then raise exception 'duplicate event failed';end if;
 if (select count(*) from public.club_memberships where payment_id=order_id)<>1 then raise exception 'duplicate entitlement';end if;
 if public.club_payment_event(order_id,'refund',8900,'eur',null,'pi_fixture',100)<>'ok' then raise exception 'partial refund failed';end if;
 if not exists(select 1 from public.club_memberships where payment_id=order_id and status='suspended') then raise exception 'partial refund did not suspend';end if;
 if public.club_payment_event(order_id,'refund',8900,'eur',null,'pi_fixture',8900)<>'ok' then raise exception 'full refund failed';end if;
 if not exists(select 1 from public.club_memberships where payment_id=order_id and status='refunded') then raise exception 'refund did not revoke';end if;
 if not exists(select 1 from public.club_payment_summary() where currency='eur' and confirmed_minor=8900 and refund_minor=8900 and net_minor=0) then raise exception 'payment summary mismatch';end if;
 if public.club_payment_event(order_id,'paid',8900,'eur','cs_test_fixture','pi_fixture',0)<>'ok' then raise exception 'late event failed';end if;
 if not exists(select 1 from public.club_memberships where payment_id=order_id and status='refunded') then raise exception 'late paid event resurrected benefit';end if;
 j:=public.club_begin_checkout(u6,7500,'gbp','en','https://ci-fixture.vercel.app');order_id:=(j->>'id')::uuid;
 if public.club_payment_event(order_id,'expired',7500,'gbp','cs_test_expired',null,0)<>'ok' then raise exception 'expiry failed';end if;
 if exists(select 1 from public.club_memberships where payment_id=order_id) then raise exception 'expired checkout granted membership';end if;
 b2:=public.club_issue_batch(actor,d,'Race fixture',array[repeat('c',64)],null,'wholesale','EUR',30);
 if not public.club_admin_action(actor,'batch_release',b2) then raise exception 'race setup failed';end if;
 raise notice 'Club DB scenarios passed: 10,000 codes, access controls, lifecycle, payment replay and refund';
end;
$scenario$;
reset role;
