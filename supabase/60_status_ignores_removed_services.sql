-- 60 · Expert status saves on orders whose services were changed (9 Dec 2026)
--
-- Problem: when a service is removed from an order (e.g. LinkedIn taken off "ATS CV + Cover letter + LinkedIn"),
-- its entry stayed in the per-service status map extra.tst. The server then counted 2 services, the app counted 1
-- and sent no service name, so set_task_status refused every expert update with
-- "Pick which service of this order you are updating" — and the overall status stayed at the removed service's
-- PENDING. Found on 4 orders (9 Dec): DIGAMMA-1796222617516 (Shannon), SIGMA-1794924415055 (Hafsath Muyeena),
-- DJANDJA-1796104519945 (Sazna), WAU-1793944796085 (Fathimath Ishfana; order could never close).
--
-- Fix:
--  1. set_task_status only looks at services the order still has (same mapping as the app: svc_type()).
--  2. Trigger trg_h_prune_tst (written as pending SQL 53) drops such entries whenever an order is saved.
--  Also: a repeated action (e.g. Share draft again) keeps the first date in extra.tAt and adds an entry to extra.tLog.
--  3. One-time repair of the orders that already have a left-over entry. Status only moves forward;
--     the per-service history extra.tAt is kept untouched.
-- Safe to run twice.

-- 1 ------------------------------------------------------------------------------------------
create or replace function public.set_task_status(p_id text, p_status text, p_task text default null::text, p_types text[] default null::text[])
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $fn$
declare
  me text := my_expert();
  boss boolean := coalesce(is_mgmt(), false) or coalesce(is_head(), false) or coalesce(is_pmgr(), false);
  rk jsonb := '{"PENDING":0,"DRAFT SHARED":1,"REVISION":2,"CV SUBMITTED":3,"CLOSED":4}'::jsonb;
  o orders%rowtype; ex jsonb; tst jsonb; tat jsonb; k text; overall text; n int; ty text[];
  nowms numeric := floor(extract(epoch from clock_timestamp()) * 1000);
  nme text;
begin
  if p_status is null or (rk->p_status) is null then raise exception 'Unknown status %', p_status; end if;
  if me is null and not boss then raise exception 'Only the assigned expert, management or operations can change work status'; end if;
  select * into o from orders where id = p_id for update;
  if not found then raise exception 'Order % was not found', p_id; end if;
  if coalesce(o.summary, false) then raise exception 'Sheet adjustment lines are read-only'; end if;
  ex := coalesce(o.extra, '{}'::jsonb);
  if me is not null and not boss then
    nme := upper(regexp_replace(trim(me), '\s+', ' ', 'g'));
    if not (exists (select 1 from order_experts oe where oe.order_id = p_id and upper(regexp_replace(trim(oe.expert_code), '\s+', ' ', 'g')) = nme and (p_task is null or oe.service_type = p_task))
        or (coalesce(p_task, 'cv') = 'cv' and upper(regexp_replace(trim(coalesce(ex->>'expert', '')), '\s+', ' ', 'g')) = nme)
        or (p_task is not null and upper(regexp_replace(trim(coalesce(ex->'wx'->>p_task, '')), '\s+', ' ', 'g')) = nme)) then
      raise exception 'This order is not assigned to you';
    end if;
    if p_status = 'PENDING' then raise exception 'Work cannot be moved back to Not started. Ask operations'; end if;
    if o.pay_status = 'PARTIAL' and p_status in ('CV SUBMITTED', 'CLOSED') then raise exception 'Balance not received yet. Share draft only'; end if;
  end if;

  tst := case when jsonb_typeof(ex->'tst') = 'object' then ex->'tst' else '{}'::jsonb end;
  -- 60: ignore status entries of services the order no longer has
  select array_agg(distinct svc_type(s)) into ty
    from jsonb_array_elements_text(case when jsonb_typeof(ex->'services') = 'array' then ex->'services' else to_jsonb(coalesce(o.services, '{}'::text[])) end) s;
  if coalesce(array_length(ty, 1), 0) > 0 then
    select coalesce(jsonb_object_agg(e.k, e.v), '{}'::jsonb) into tst from jsonb_each(tst) e(k, v) where e.k = any(ty);
  end if;
  if p_task is not null and coalesce(array_length(ty, 1), 0) = 1 and p_task = ty[1] and (tst->p_task) is null then
    p_task := null; -- single-service order: the service name is not needed
  end if;
  if p_types is not null and coalesce(array_length(p_types, 1), 0) > 1 then
    foreach k in array p_types loop
      if (tst->k) is null and (coalesce(array_length(ty, 1), 0) = 0 or k = any(ty)) then tst := tst || jsonb_build_object(k, o.status); end if;
    end loop;
  end if;
  select count(*) into n from jsonb_object_keys(tst);
  tat := case when jsonb_typeof(ex->'tAt') = 'object' then ex->'tAt' else '{}'::jsonb end;

  if n > 1 then
    if p_task is null or (tst->p_task) is null then
      if me is not null and not boss then raise exception 'Pick which service of this order you are updating'; end if;
      for k in select jsonb_object_keys(tst) loop
        tst := tst || jsonb_build_object(k, p_status);
        tat := tat || jsonb_build_object(k, jsonb_build_object(p_status, nowms) || coalesce(tat->k, '{}'::jsonb));
      end loop;
    else
      tst := tst || jsonb_build_object(p_task, p_status);
      tat := tat || jsonb_build_object(p_task, jsonb_build_object(p_status, nowms) || coalesce(tat->p_task, '{}'::jsonb));
    end if;
    select v into overall from jsonb_each_text(tst) t(kk, v) order by (rk->>v)::int nulls first limit 1;
  else
    overall := p_status;
    for k in select jsonb_object_keys(tst) loop
      tst := tst || jsonb_build_object(k, p_status);
      tat := tat || jsonb_build_object(k, jsonb_build_object(p_status, nowms) || coalesce(tat->k, '{}'::jsonb));
    end loop;
  end if;

  -- 60: every status action is kept in a history (tLog); tAt keeps the FIRST time each status was reached
  ex := ex || jsonb_build_object('tLog', coalesce(case when jsonb_typeof(ex->'tLog') = 'array' then ex->'tLog' end, '[]'::jsonb)
        || jsonb_build_array(jsonb_build_object('t', coalesce(p_task, (select string_agg(x, '+') from jsonb_object_keys(tst) x), 'cv'), 's', p_status, 'at', nowms, 'by', coalesce(me, 'manager'))));
  ex := ex || jsonb_build_object('status', overall);
  if n > 0 or jsonb_typeof(ex->'tst') = 'object' then ex := ex || jsonb_build_object('tst', tst, 'tAt', tat); end if;
  if (rk->>overall)::int >= 3 and coalesce(ex->>'submitAt', '') in ('', '0') then ex := ex || jsonb_build_object('submitAt', nowms); end if;
  if overall = 'CLOSED' then ex := ex || jsonb_build_object('closeAt', nowms); end if;

  update orders set status = overall, extra = ex where id = p_id returning * into o;
  if not found then raise exception 'Order % was not saved', p_id; end if;
  return jsonb_build_object('id', o.id, 'date', o.date, 'price', o.price, 'paid', o.paid, 'pay_status', o.pay_status, 'status', o.status, 'extra', o.extra);
end $fn$;

-- 2 ------------------------------------------------------------------------------------------
create or replace function public.prune_tst_services() returns trigger
language plpgsql set search_path = public as $fn$
declare
  ty text[]; m jsonb; ov text; nowms numeric := floor(extract(epoch from clock_timestamp()) * 1000);
  rk jsonb := '{"PENDING":0,"DRAFT SHARED":1,"REVISION":2,"CV SUBMITTED":3,"CLOSED":4}'::jsonb;
begin
  if coalesce(jsonb_typeof(new.extra->'tst'), '') <> 'object'
     or coalesce(jsonb_typeof(new.extra->'services'), '') <> 'array'
     or jsonb_array_length(new.extra->'services') = 0 then
    return new;
  end if;
  select array_agg(distinct case
           when s = 'INTERVIEW TRAINING SESSION' then 'interview'
           when s = 'LINKEDIN OPTIMIZATION' then 'linkedin'
           when s = 'PORTFOLIO WEBSITE' then 'portfolio'
           when s in ('JOB PORTAL OPTIMISATION', 'NAUKRI OPTIMISATION', 'INDEED OPTIMISATION') then 'jobportal'
           else 'cv' end)
    into ty from jsonb_array_elements_text(new.extra->'services') s;
  select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) into m
    from jsonb_each(new.extra->'tst') e(k, v) where k = any(ty);
  if m = (new.extra->'tst') or m = '{}'::jsonb then return new; end if;

  new.extra := jsonb_set(new.extra, '{tst}', m);
  select v into ov from jsonb_each_text(m) t(k, v) order by (rk->>v)::int nulls first limit 1;
  if ov is null or (rk->ov) is null then return new; end if;
  if (rk->>ov)::int > coalesce((rk->>new.status)::int, -1) then
    new.status := ov;
    if (new.extra->'status') is not null then new.extra := jsonb_set(new.extra, '{status}', to_jsonb(ov)); end if;
    if (rk->>ov)::int >= 3 and coalesce(new.extra->>'submitAt', '') in ('', '0') then
      new.extra := jsonb_set(new.extra, '{submitAt}', to_jsonb(nowms));
    end if;
    if ov = 'CLOSED' and coalesce(new.extra->>'closeAt', '') in ('', '0') then
      new.extra := jsonb_set(new.extra, '{closeAt}', to_jsonb(nowms));
    end if;
  end if;
  return new;
end $fn$;

drop trigger if exists trg_h_prune_tst on public.orders;
create trigger trg_h_prune_tst before update on public.orders
  for each row execute function public.prune_tst_services();



-- 3 ------------------------------------------------------------------------------------------
-- One-time repair (the trigger above does the work on this no-op touch). Guard off so the row is not re-dated.
alter table orders disable trigger trg_guard_orders;
update orders o set extra = o.extra
where jsonb_typeof(o.extra->'tst') = 'object' and jsonb_typeof(o.extra->'services') = 'array' and jsonb_array_length(o.extra->'services') > 0
  and exists (select 1 from jsonb_object_keys(o.extra->'tst') k
              where not k = any(coalesce((select array_agg(distinct svc_type(s)) from jsonb_array_elements_text(o.extra->'services') s), '{}'::text[])));
alter table orders enable trigger trg_guard_orders;

-- Check (should return no rows):
-- select id, extra->'services', extra->'tst' from orders o where jsonb_typeof(extra->'tst')='object' and exists (select 1 from jsonb_object_keys(extra->'tst') k where not k = any(coalesce((select array_agg(distinct svc_type(s)) from jsonb_array_elements_text(extra->'services') s),'{}')));
