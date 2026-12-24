-- Additive Club-only payment reconciliation; legacy preview orders are unchanged.
alter table public.club_payments
 add column if not exists quote_amount_minor integer,
 add column if not exists quote_country text,
 add column if not exists tax_behavior text,
 add column if not exists paid_total_minor integer,
 add column if not exists tax_minor integer,
 add column if not exists billing_country text;
alter table public.club_payments add constraint club_payment_quote_v2_check check (
 (quote_amount_minor is null and quote_country is null and tax_behavior is null and paid_total_minor is null and tax_minor is null and billing_country is null)
 or (quote_amount_minor is not null and quote_amount_minor>0 and quote_country is not null and quote_country ~ '^[A-Z]{2}$'
 and tax_behavior is not null and tax_behavior=case when quote_country='FR' then 'inclusive' else 'exclusive' end
 and ((paid_total_minor is null and tax_minor is null and billing_country is null and amount_minor=quote_amount_minor)
 or (paid_total_minor is not null and paid_total_minor=amount_minor and paid_total_minor>0 and tax_minor is not null and tax_minor between 0 and paid_total_minor and (billing_country is null or billing_country ~ '^[A-Z]{2}$'))))
);
create function public.club_begin_checkout_v2(p_user uuid,p_amount integer,p_currency text,p_locale text,p_origin text,p_country text,p_tax_behavior text)
returns jsonb language plpgsql security invoker set search_path to '' as $$
declare o public.club_payments%rowtype;
begin
 if p_amount is null or p_amount<=0 or p_country is null or p_country !~ '^[A-Z]{2}$' or p_tax_behavior is distinct from (case when p_country='FR' then 'inclusive' else 'exclusive' end) then return jsonb_build_object('error','invalid');end if;
 perform 1 from public.club_profiles where user_id=p_user for update;
 if not found then return jsonb_build_object('error','unavailable');end if;
 if exists(select 1 from public.club_memberships where user_id=p_user and status in ('active','suspended') and ends_at>now()) then return jsonb_build_object('error','already_active');end if;
 if exists(select 1 from public.club_payments where user_id=p_user and state in ('review','partial_refund')) then return jsonb_build_object('error','review');end if;
 select * into o from public.club_payments where user_id=p_user and state='pending';
 if found then
  if o.quote_amount_minor is distinct from p_amount or o.currency is distinct from p_currency or o.quote_country is distinct from p_country or o.tax_behavior is distinct from p_tax_behavior or o.return_origin is distinct from p_origin then return jsonb_build_object('error','pending_other_price');end if;
  return to_jsonb(o);
 end if;
 insert into public.club_payments(user_id,amount_minor,currency,locale,return_origin,quote_amount_minor,quote_country,tax_behavior)
 values(p_user,p_amount,p_currency,p_locale,p_origin,p_amount,p_country,p_tax_behavior) returning * into o;
 return to_jsonb(o);
end; $$;
create function public.club_payment_event_v2(p_order uuid,p_kind text,p_amount integer,p_currency text,p_session text,p_intent text,p_refunded integer,p_tax integer,p_country text,p_tax_complete boolean)
returns text language plpgsql security invoker set search_path to '' as $$
declare o public.club_payments%rowtype; v_user uuid; valid_price boolean;
begin
 select user_id into v_user from public.club_payments where id=p_order;
 if not found then return 'unknown';end if;
 perform 1 from public.club_profiles where user_id=v_user for update;
 select * into o from public.club_payments where id=p_order for update;
 if o.quote_amount_minor is null or o.currency is distinct from p_currency then return 'mismatch';end if;
 if (o.stripe_session_id is not null and p_session is not null and o.stripe_session_id<>p_session) or (o.stripe_payment_intent is not null and p_intent is not null and o.stripe_payment_intent<>p_intent) then return 'mismatch';end if;
 if p_kind in ('attach','expired') then
  if p_session is null then return 'mismatch';end if;
  return public.club_payment_event(p_order,p_kind,o.amount_minor,p_currency,p_session,p_intent,0);
 elsif p_kind='refund' then
  -- Refund notification can arrive before Checkout completion. Retry until the gross receipt exists.
  if o.paid_total_minor is null or o.paid_total_minor is distinct from p_amount or o.stripe_payment_intent is distinct from p_intent then return 'retry';end if;
  return public.club_payment_event(p_order,'refund',p_amount,p_currency,p_session,p_intent,p_refunded);
 elsif p_kind='paid' then
  if p_session is null or p_intent is null or p_amount is null or p_amount<=0 or p_tax is null or p_tax<0 or p_tax>p_amount or (p_country is not null and p_country !~ '^[A-Z]{2}$') then return 'mismatch';end if;
  if o.paid_total_minor is not null then
   if o.paid_total_minor is distinct from p_amount or o.tax_minor is distinct from p_tax or o.billing_country is distinct from p_country then return 'mismatch';end if;
   return 'ok';
  end if;
  valid_price := p_tax_complete is true and p_country is not distinct from o.quote_country and
   case when o.tax_behavior='inclusive' then p_amount=o.quote_amount_minor else p_amount-p_tax=o.quote_amount_minor end;
  -- Keep the actual gross receipt for refunds/reconciliation even if the order is held for review.
  update public.club_payments set amount_minor=p_amount,paid_total_minor=p_amount,tax_minor=p_tax,billing_country=p_country,stripe_session_id=p_session,stripe_payment_intent=p_intent,updated_at=now() where id=p_order;
  if not valid_price then
   update public.club_payments set state='review' where id=p_order;
   insert into public.club_audit_logs(actor_id,event,subject_id) values(o.user_id,'payment_requires_review',p_order);
   return 'ok';
  end if;
  return public.club_payment_event(p_order,'paid',p_amount,p_currency,p_session,p_intent,0);
 end if;
 return 'mismatch';
end; $$;
revoke all on function public.club_begin_checkout_v2(uuid,integer,text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.club_begin_checkout_v2(uuid,integer,text,text,text,text,text) to service_role;
revoke all on function public.club_payment_event_v2(uuid,text,integer,text,text,text,integer,integer,text,boolean) from public,anon,authenticated;
grant execute on function public.club_payment_event_v2(uuid,text,integer,text,text,text,integer,integer,text,boolean) to service_role;
