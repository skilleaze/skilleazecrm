-- 59 · Job portal optimisation: each portal is its own task (8 Dec 2026)
-- Owner rule: every completed job portal = 50 points for the expert who did that portal.
--   extra.portals      = number of portals the customer paid for (already saved on every order)
--   extra.jpd          = { "<key>": { "done": true|false, "by": "<who>", "at": <ms> } }   one entry per portal
--                        key = "1".."N" for JOB PORTAL OPTIMISATION, or the old service name
--                        (NAUKRI OPTIMISATION / INDEED OPTIMISATION) for old single-portal orders
--   extra.jpx          = { "<key>": "<expert code>" }  optional: a different expert for one portal
--                        (empty = the order's job portal expert, extra.wx.jobportal)
-- Safe to run more than once.

-- 1. Mark one portal done (or, for management / Head of Ops / Puttur manager only, not done).
--    Locks the order row; a portal already done stays done (no second award).
create or replace function public.set_portal_done(p_id text, p_key text, p_done boolean default true)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $fn$
declare
  me text := my_expert();
  boss boolean := coalesce(is_mgmt(), false) or coalesce(is_head(), false) or coalesce(is_pmgr(), false);
  o orders%rowtype; ex jsonb; jpd jsonb; cur jsonb; nme text; who text; n int;
  nowms numeric := floor(extract(epoch from clock_timestamp()) * 1000);
  svs jsonb;
begin
  if p_key is null or p_key = '' then raise exception 'Pick a portal'; end if;
  if me is null and not boss then raise exception 'Only the assigned expert, management or operations can mark a portal done'; end if;
  select * into o from orders where id = p_id for update;
  if not found then raise exception 'Order % was not found', p_id; end if;
  if coalesce(o.summary, false) then raise exception 'Sheet adjustment lines are read-only'; end if;
  ex := coalesce(o.extra, '{}'::jsonb);
  svs := case when jsonb_typeof(ex->'services') = 'array' then ex->'services' else to_jsonb(coalesce(o.services, '{}'::text[])) end;

  -- the portal must exist on this order
  if p_key ~ '^[0-9]+$' then
    if not (svs @> '["JOB PORTAL OPTIMISATION"]'::jsonb) then raise exception 'This order has no job portal optimisation'; end if;
    n := case when coalesce(ex->>'portals', '') ~ '^[0-9]+(\.[0-9]+)?$' then greatest(1, round((ex->>'portals')::numeric)::int) else 1 end;
    if p_key::int < 1 or p_key::int > n then raise exception 'This order has % portal(s)', n; end if;
  elsif p_key in ('NAUKRI OPTIMISATION', 'INDEED OPTIMISATION') then
    if not (svs @> jsonb_build_array(p_key)) then raise exception 'This order has no %', p_key; end if;
  else
    raise exception 'Unknown portal %', p_key;
  end if;

  if me is not null and not boss then
    nme := upper(regexp_replace(trim(me), '\s+', ' ', 'g'));
    who := nullif(trim(coalesce(ex->'jpx'->>p_key, '')), '');
    if who is not null then
      if upper(regexp_replace(who, '\s+', ' ', 'g')) <> nme then raise exception 'This portal is assigned to another expert'; end if;
    elsif not (
         upper(regexp_replace(trim(coalesce(ex->'wx'->>'jobportal', '')), '\s+', ' ', 'g')) = nme
      or exists (select 1 from order_experts oe where oe.order_id = p_id and oe.service_type = 'jobportal'
                   and upper(regexp_replace(trim(oe.expert_code), '\s+', ' ', 'g')) = nme)
      or ((ex->'wx'->'jobportal') is null and upper(regexp_replace(trim(coalesce(ex->>'expert', '')), '\s+', ' ', 'g')) = nme)) then
      raise exception 'This order is not assigned to you';
    end if;
    if not p_done then raise exception 'A completed portal cannot be undone. Ask operations'; end if;
    if o.pay_status = 'PARTIAL' then raise exception 'Balance not received yet. Share draft only'; end if;
  end if;

  jpd := case when jsonb_typeof(ex->'jpd') = 'object' then ex->'jpd' else '{}'::jsonb end;
  cur := jpd->p_key;
  -- already in the asked state: nothing to change (never a second award)
  if cur is not null and coalesce((cur->>'done')::boolean, true) = p_done then
    return jsonb_build_object('id', o.id, 'date', o.date, 'price', o.price, 'paid', o.paid, 'pay_status', o.pay_status, 'status', o.status, 'extra', o.extra);
  end if;
  jpd := jpd || jsonb_build_object(p_key, jsonb_build_object('done', p_done, 'by', coalesce(me, 'manager'), 'at', nowms));
  ex := ex || jsonb_build_object('jpd', jpd);

  update orders set extra = ex where id = p_id returning * into o;
  if not found then raise exception 'Order % was not saved', p_id; end if;
  return jsonb_build_object('id', o.id, 'date', o.date, 'price', o.price, 'paid', o.paid, 'pay_status', o.pay_status, 'status', o.status, 'extra', o.extra);
end $fn$;

grant execute on function public.set_portal_done(text, text, boolean) to authenticated;

-- 2. A portal given to a different expert (extra.jpx) is listed in order_experts as 'jp:<key>',
--    so that expert can open the order (o_read uses order_experts). Same as before for wx.
create or replace function public.sync_order_experts()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $fn$
declare k text; v text; code text; wx jsonb; jx jsonb;
begin
  if pg_trigger_depth() > 1 then return new; end if;
  wx := case when jsonb_typeof(new.extra->'wx') = 'object' then new.extra->'wx' else '{}'::jsonb end;
  -- extra.expert is the CV expert, unless it is just a copy of another service's expert
  if coalesce(trim(new.extra->>'expert'), '') <> '' and (wx->'cv') is null
     and not exists (select 1 from jsonb_each_text(wx) w
                     where upper(regexp_replace(trim(w.value), '\s+', ' ', 'g')) = upper(regexp_replace(trim(new.extra->>'expert'), '\s+', ' ', 'g'))) then
    wx := wx || jsonb_build_object('cv', new.extra->>'expert');
  end if;
  for k, v in select key, value from jsonb_each_text(wx) loop
    if k not in ('cv', 'linkedin', 'portfolio', 'jobportal', 'interview') then continue; end if;
    if coalesce(trim(v), '') = '' then
      delete from order_experts where order_id = new.id and service_type = k;
    else
      code := null;
      select e.code into code from experts e
        where upper(regexp_replace(trim(e.code), '\s+', ' ', 'g')) = upper(regexp_replace(trim(v), '\s+', ' ', 'g')) limit 1;
      if code is null then
        select p.expert_code into code from profiles p
          where p.expert_code is not null
            and upper(regexp_replace(trim(p.expert_code), '\s+', ' ', 'g')) = upper(regexp_replace(trim(v), '\s+', ' ', 'g')) limit 1;
      end if;
      if code is not null then
        insert into order_experts (order_id, service_type, expert_code) values (new.id, k, code)
        on conflict (order_id, service_type) do update set expert_code = excluded.expert_code
          where order_experts.expert_code is distinct from excluded.expert_code;
      end if;
    end if;
  end loop;

  -- 59: per-portal experts
  jx := case when jsonb_typeof(new.extra->'jpx') = 'object' then new.extra->'jpx' else '{}'::jsonb end;
  delete from order_experts oe where oe.order_id = new.id and oe.service_type like 'jp:%'
    and coalesce(trim(jx->>substr(oe.service_type, 4)), '') = '';
  for k, v in select key, value from jsonb_each_text(jx) loop
    if coalesce(trim(v), '') = '' then continue; end if;
    code := null;
    select e.code into code from experts e
      where upper(regexp_replace(trim(e.code), '\s+', ' ', 'g')) = upper(regexp_replace(trim(v), '\s+', ' ', 'g')) limit 1;
    if code is null then
      select p.expert_code into code from profiles p
        where p.expert_code is not null
          and upper(regexp_replace(trim(p.expert_code), '\s+', ' ', 'g')) = upper(regexp_replace(trim(v), '\s+', ' ', 'g')) limit 1;
    end if;
    if code is not null then
      insert into order_experts (order_id, service_type, expert_code) values (new.id, 'jp:' || k, code)
      on conflict (order_id, service_type) do update set expert_code = excluded.expert_code
        where order_experts.expert_code is distinct from excluded.expert_code;
    end if;
  end loop;
  return new;
end $fn$;

-- Check (read only): multi-portal orders and how many portals are marked done
-- select id, date, status, extra->>'portals' portals, extra->>'portal' names, extra->'wx'->>'jobportal' expert,
--        extra->'tst'->>'jobportal' task, extra->'jpd' done, extra->'jpx' per_portal_expert
-- from orders where extra->'services' @> '["JOB PORTAL OPTIMISATION"]'::jsonb order by date desc;
