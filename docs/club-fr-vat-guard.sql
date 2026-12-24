-- Owner confirmed France VAT at 20% for the Club annual pass on 2026-12-24.
-- Review any France receipt not matching the declared rate; do not activate membership.
create or replace function public.club_payment_event_v2(p_order uuid,p_kind text,p_amount integer,p_currency text,p_session text,p_intent text,p_refunded integer,p_tax integer,p_country text,p_tax_complete boolean)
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
   case when o.tax_behavior='inclusive' then p_amount=o.quote_amount_minor and p_tax=round(o.quote_amount_minor::numeric/6)::integer else p_amount-p_tax=o.quote_amount_minor end;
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
