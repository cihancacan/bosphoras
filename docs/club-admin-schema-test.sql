
-- Apply after club-schema-test.sql on isolated test project only.
begin;
alter table public.club_activation_batches
 add column distribution_mode text not null default 'manual' check(distribution_mode in ('manual','wholesale')),
 add column negotiated_currency text check(negotiated_currency ~ '^[A-Z]{3} public.club_issue_batch(p_actor uuid,p_distributor uuid,p_label text,p_hashes text[],p_expires timestamptz,p_mode text,p_currency text,p_price numeric)
returns uuid language plpgsql security invoker set search_path='' as $$
declare v_batch uuid;
begin
 if cardinality(p_hashes) not between 1 and 10000 or length(p_label) not between 1 and 100 then raise exception 'Invalid batch'; end if;
 if not exists(select 1 from public.club_distributors where id=p_distributor) then raise exception 'Invalid distributor'; end if;
 if p_mode not in ('manual','wholesale') or (p_currency is null)<>(p_price is null) or (p_mode='wholesale' and p_price is null) then raise exception 'Invalid commercial terms'; end if;
 insert into public.club_activation_batches(distributor_id,label,distribution_mode,negotiated_currency,negotiated_unit_price) values(p_distributor,p_label,p_mode,p_currency,p_price) returning id into v_batch;
 insert into public.club_activation_codes(distributor_id,batch_id,code_hash,status,expires_at)
 select p_distributor,v_batch,h,'pending',p_expires from unnest(p_hashes) h;
 insert into public.club_audit_logs(actor_id,event,subject_id) values(p_actor,'batch_issued',v_batch);
 return v_batch;
end $$;
revoke all on function public.club_issue_batch(uuid,uuid,text,text[],timestamptz,text,text,numeric) from public,anon,authenticated;
grant execute on function public.club_issue_batch(uuid,uuid,text,text[],timestamptz,text,text,numeric) to service_role;
create function public.club_admin_action(p_actor uuid,p_action text,p_id uuid)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer; v_batch public.club_activation_batches%rowtype;
begin
 if p_action in ('batch_release','batch_revoke') then
  select * into v_batch from public.club_activation_batches where id=p_id for update;
  if not found or v_batch.revoked_at is not null then return false; end if;
  if p_action='batch_release' then
   if v_batch.distribution_mode<>'wholesale' or v_batch.released_at is not null or not exists(select 1 from public.club_distributors where id=v_batch.distributor_id and enabled) then return false;end if;
   update public.club_activation_codes set status='ready' where batch_id=p_id and status='pending' and redeemed_by is null and (expires_at is null or expires_at>now());
   get diagnostics n=row_count;
   if n=0 then return false;end if;
   update public.club_activation_batches set released_at=now() where id=p_id;
  else
   update public.club_activation_codes set status='revoked' where batch_id=p_id and status in ('pending','ready') and redeemed_by is null;
   update public.club_activation_batches set revoked_at=now() where id=p_id;
  end if;
  insert into public.club_audit_logs(actor_id,event,subject_id) values(p_actor,p_action,p_id);
  return true;
 elsif p_action='code_ready' then
 update public.club_activation_codes set status='ready' where id=p_id and status='pending' and redeemed_by is null and (expires_at is null or expires_at>now());
 elsif p_action='code_revoke' then
 update public.club_activation_codes set status='revoked' where id=p_id and status in ('pending','ready') and redeemed_by is null;
 elsif p_action='membership_suspend' then
 update public.club_memberships set status='suspended' where id=p_id and status='active' and ends_at>now();
 elsif p_action='distributor_enable' then
 update public.club_distributors set enabled=true where id=p_id and not enabled;
 elsif p_action='distributor_disable' then
 update public.club_distributors set enabled=false where id=p_id and enabled;
 else return false;
 end if;
 get diagnostics n=row_count;
 if n<>1 then return false; end if;
 insert into public.club_audit_logs(actor_id,event,subject_id) values(p_actor,p_action,p_id);
 return true;
end $$;
revoke all on function public.club_admin_action(uuid,text,uuid) from public,anon,authenticated;
grant execute on function public.club_admin_action(uuid,text,uuid) to service_role;
create function public.club_batch_summary()
returns table(id uuid,label text,distributor_id uuid,created_at timestamptz,distribution_mode text,negotiated_currency text,negotiated_unit_price numeric,released_at timestamptz,revoked_at timestamptz,total bigint,pending bigint,ready bigint,redeemed bigint,revoked bigint,expired bigint)
language sql stable security invoker set search_path='' as $
 select b.id,b.label,b.distributor_id,b.created_at,b.distribution_mode,b.negotiated_currency,b.negotiated_unit_price,b.released_at,b.revoked_at,
 count(c.id),count(c.id) filter(where c.status='pending'),count(c.id) filter(where c.status='ready' and (c.expires_at is null or c.expires_at>now())),
 count(c.id) filter(where c.status='redeemed'),count(c.id) filter(where c.status='revoked'),count(c.id) filter(where c.status='ready' and c.expires_at<=now())
 from (select * from public.club_activation_batches order by created_at desc limit 100) b left join public.club_activation_codes c on c.batch_id=b.id
 group by b.id,b.label,b.distributor_id,b.created_at,b.distribution_mode,b.negotiated_currency,b.negotiated_unit_price,b.released_at,b.revoked_at
 order by b.created_at desc
$;
revoke all on function public.club_batch_summary() from public,anon,authenticated;
grant execute on function public.club_batch_summary() to service_role;
create function public.club_add_distributor(p_actor uuid,p_slug text,p_name text)
returns uuid language plpgsql security invoker set search_path='' as $
declare v_id uuid;
begin
 if p_slug !~ '^[a-z0-9-]{1,60}),
 add column negotiated_unit_price numeric(18,4) check(negotiated_unit_price>=0),
 add column released_at timestamptz,
 add column revoked_at timestamptz,
 add constraint club_batch_price_pair check((negotiated_currency is null)=(negotiated_unit_price is null));
create index club_codes_batch_status_idx on public.club_activation_codes(batch_id,status);
create function public.club_issue_batch(p_actor uuid,p_distributor uuid,p_label text,p_hashes text[],p_expires timestamptz)
returns uuid language plpgsql security invoker set search_path='' as $$
declare v_batch uuid;
begin
 if cardinality(p_hashes) not between 1 and 100 or length(p_label) not between 1 and 100 then raise exception 'Invalid batch'; end if;
 if not exists(select 1 from public.club_distributors where id=p_distributor) then raise exception 'Invalid distributor'; end if;
 insert into public.club_activation_batches(distributor_id,label) values(p_distributor,p_label) returning id into v_batch;
 insert into public.club_activation_codes(distributor_id,batch_id,code_hash,status,expires_at)
 select p_distributor,v_batch,h,'pending',p_expires from unnest(p_hashes) h;
 insert into public.club_audit_logs(actor_id,event,subject_id) values(p_actor,'batch_issued',v_batch);
 return v_batch;
end $$;
revoke all on function public.club_issue_batch(uuid,uuid,text,text[],timestamptz,text,text,numeric) from public,anon,authenticated;
grant execute on function public.club_issue_batch(uuid,uuid,text,text[],timestamptz,text,text,numeric) to service_role;
create function public.club_admin_action(p_actor uuid,p_action text,p_id uuid)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if p_action='code_ready' then
 update public.club_activation_codes set status='ready' where id=p_id and status='pending' and redeemed_by is null and (expires_at is null or expires_at>now());
 elsif p_action='code_revoke' then
 update public.club_activation_codes set status='revoked' where id=p_id and status in ('pending','ready') and redeemed_by is null;
 elsif p_action='membership_suspend' then
 update public.club_memberships set status='suspended' where id=p_id and status='active' and ends_at>now();
 elsif p_action='distributor_enable' then
 update public.club_distributors set enabled=true where id=p_id and not enabled;
 elsif p_action='distributor_disable' then
 update public.club_distributors set enabled=false where id=p_id and enabled;
 else return false;
 end if;
 get diagnostics n=row_count;
 if n<>1 then return false; end if;
 insert into public.club_audit_logs(actor_id,event,subject_id) values(p_actor,p_action,p_id);
 return true;
end $$;
revoke all on function public.club_admin_action(uuid,text,uuid) from public,anon,authenticated;
grant execute on function public.club_admin_action(uuid,text,uuid) to service_role;
commit;
 or length(p_name) not between 1 and 100 then raise exception 'Invalid distributor';end if;
 insert into public.club_distributors(slug,name,enabled) values(p_slug,p_name,false) returning id into v_id;
 insert into public.club_audit_logs(actor_id,event,subject_id) values(p_actor,'distributor_created',v_id);
 return v_id;
end $;
revoke all on function public.club_add_distributor(uuid,text,text) from public,anon,authenticated;
grant execute on function public.club_add_distributor(uuid,text,text) to service_role;
commit;
),
 add column negotiated_unit_price numeric(18,4) check(negotiated_unit_price>=0),
 add column released_at timestamptz,
 add column revoked_at timestamptz,
 add constraint club_batch_price_pair check((negotiated_currency is null)=(negotiated_unit_price is null));
create index club_codes_batch_status_idx on public.club_activation_codes(batch_id,status);
create function public.club_issue_batch(p_actor uuid,p_distributor uuid,p_label text,p_hashes text[],p_expires timestamptz)
returns uuid language plpgsql security invoker set search_path='' as $$
declare v_batch uuid;
begin
 if cardinality(p_hashes) not between 1 and 100 or length(p_label) not between 1 and 100 then raise exception 'Invalid batch'; end if;
 if not exists(select 1 from public.club_distributors where id=p_distributor) then raise exception 'Invalid distributor'; end if;
 insert into public.club_activation_batches(distributor_id,label) values(p_distributor,p_label) returning id into v_batch;
 insert into public.club_activation_codes(distributor_id,batch_id,code_hash,status,expires_at)
 select p_distributor,v_batch,h,'pending',p_expires from unnest(p_hashes) h;
 insert into public.club_audit_logs(actor_id,event,subject_id) values(p_actor,'batch_issued',v_batch);
 return v_batch;
end $$;
revoke all on function public.club_issue_batch(uuid,uuid,text,text[],timestamptz,text,text,numeric) from public,anon,authenticated;
grant execute on function public.club_issue_batch(uuid,uuid,text,text[],timestamptz,text,text,numeric) to service_role;
create function public.club_admin_action(p_actor uuid,p_action text,p_id uuid)
returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if p_action='code_ready' then
 update public.club_activation_codes set status='ready' where id=p_id and status='pending' and redeemed_by is null and (expires_at is null or expires_at>now());
 elsif p_action='code_revoke' then
 update public.club_activation_codes set status='revoked' where id=p_id and status in ('pending','ready') and redeemed_by is null;
 elsif p_action='membership_suspend' then
 update public.club_memberships set status='suspended' where id=p_id and status='active' and ends_at>now();
 elsif p_action='distributor_enable' then
 update public.club_distributors set enabled=true where id=p_id and not enabled;
 elsif p_action='distributor_disable' then
 update public.club_distributors set enabled=false where id=p_id and enabled;
 else return false;
 end if;
 get diagnostics n=row_count;
 if n<>1 then return false; end if;
 insert into public.club_audit_logs(actor_id,event,subject_id) values(p_actor,p_action,p_id);
 return true;
end $$;
revoke all on function public.club_admin_action(uuid,text,uuid) from public,anon,authenticated;
grant execute on function public.club_admin_action(uuid,text,uuid) to service_role;
commit;
