
-- Apply after club-schema-test.sql on isolated test project only.
begin;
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
revoke all on function public.club_issue_batch(uuid,uuid,text,text[],timestamptz) from public,anon,authenticated;
grant execute on function public.club_issue_batch(uuid,uuid,text,text[],timestamptz) to service_role;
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
