-- 70 · 23 Dec 2026 (owner) · Puttur automatic lead recycling.
-- A Puttur enquiry that its consultant marks Not now / Rejected / No answer (WhatsApp or call) / Asking for lower price /
-- Callback requested waits N days (default 3; for a callback: N days after the callback date). If it is still not converted,
-- the CRM moves the SAME enquiry to the next available consultant (round robin, never back to anyone who had it).
-- After the last allowed consultant (default 2 in total) also marks it, it goes to the Puttur manager's review queue.
-- Only enquiries marked from now on (a status change after this file runs) enter recycling. Cloud is untouched.
-- Safe to run twice. Access only through the functions below (RLS on, no policies).

create table if not exists public.lead_recycle (
  enquiry_id   text primary key references public.enquiries(id) on delete cascade,
  original_cse text not null,
  current_cse  text not null,
  stage        text not null default 'active',  -- active | waiting | review | converted | closed | cancelled | excluded | manual
  reason       text,                            -- enquiry status that started the wait (NOTNOW, REJECTED, NOWA, NOCALL, PRICE, CALLBACK)
  note         text,
  callback_at  timestamptz,
  marked_at    timestamptz,
  due_at       timestamptz,
  reassigned_at timestamptz,
  hops         int not null default 1,          -- consultants who have had the lead
  history      jsonb not null default '[]'::jsonb,
  updated_at   timestamptz not null default now()
);
create index if not exists lead_recycle_due on public.lead_recycle (due_at) where stage = 'waiting';
alter table public.lead_recycle enable row level security;

create table if not exists public.lead_recycle_cfg (
  id int primary key default 1 check (id = 1),
  wait_days int not null default 3 check (wait_days between 1 and 30),
  max_cons  int not null default 2 check (max_cons between 2 and 4),
  off_staff jsonb not null default '[]'::jsonb,   -- consultant ids not taking recycled leads now
  enabled   boolean not null default true,
  last_pick text,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
insert into public.lead_recycle_cfg (id) values (1) on conflict do nothing;
alter table public.lead_recycle_cfg enable row level security;

create or replace function public.lr_ev(p_ev text, p_from text, p_to text, p_status text, p_note text)
returns jsonb language sql stable as $fn$
  select jsonb_strip_nulls(jsonb_build_object('at', now(), 'ev', p_ev, 'from', p_from, 'to', p_to, 'status', p_status, 'note', nullif(p_note, '')))
$fn$;

create or replace function public.lr_last_note(e public.enquiries)
returns text language sql stable as $fn$
  select nullif(x->>'note', '') from jsonb_array_elements(coalesce(e.extra->'log', '[]'::jsonb)) with ordinality t(x, n) order by n desc limit 1
$fn$;

-- Why an enquiry must NOT be recycled (null = fine)
create or replace function public.lr_why_not(e public.enquiries)
returns text language plpgsql stable security definer set search_path to 'public' as $fn$
declare ph text := right(regexp_replace(coalesce(e.phone, ''), '\D', '', 'g'), 9);
begin
  if e.id is null then return 'enquiry deleted'; end if;
  if e.status = 'CONFIRMED' or e.order_id is not null or coalesce(e.extra->>'orderId', '') <> '' then return 'converted'; end if;
  if e.status = 'DNC' or coalesce(e.extra->>'dnc', '') = 'true' then return 'do not contact'; end if;
  if coalesce(e.extra->>'deleted', '') not in ('', 'false') then return 'enquiry deleted'; end if;
  if length(ph) < 8 then return 'invalid phone number'; end if;
  if exists (select 1 from public.orders o where right(regexp_replace(coalesce(o.phone, ''), '\D', '', 'g'), 9) = ph
             and o.pay_status is distinct from 'REFUNDED' and o.date >= (e.created_at at time zone 'Asia/Kolkata')::date - 30) then return 'customer has an order'; end if;
  if exists (select 1 from public.enquiries x where x.id <> e.id and right(regexp_replace(coalesce(x.phone, ''), '\D', '', 'g'), 9) = ph
             and coalesce(x.extra->>'deleted', '') in ('', 'false') and (x.status = 'CONFIRMED' or x.order_id is not null)) then return 'duplicate · customer already converted'; end if;
  if exists (select 1 from public.enquiries x where x.id <> e.id and right(regexp_replace(coalesce(x.phone, ''), '\D', '', 'g'), 9) = ph
             and coalesce(x.extra->>'deleted', '') in ('', 'false') and x.cse_id is distinct from e.cse_id
             and x.status not in ('NOTNOW', 'REJECTED', 'NOWA', 'NOCALL', 'PRICE', 'CALLBACK', 'DNC', 'CONFIRMED')) then return 'duplicate · open with another consultant'; end if;
  return null;
end $fn$;

-- Keeps the recycling record in step with what consultants do on the enquiry
create or replace function public.lead_recycle_on_enq()
returns trigger language plpgsql security definer set search_path to 'public' as $fn$
declare trig text[] := array['NOTNOW', 'REJECTED', 'NOWA', 'NOCALL', 'PRICE', 'CALLBACK'];
        r public.lead_recycle; c public.lead_recycle_cfg; cb timestamptz; due timestamptz; changed boolean;
begin
  if coalesce(current_setting('skz.recycle', true), '') = '1' then return new; end if;   -- the CRM's own move
  select * into c from public.lead_recycle_cfg where id = 1;
  select * into r from public.lead_recycle where enquiry_id = new.id for update;
  changed := tg_op = 'INSERT' or old.status is distinct from new.status;

  if new.status = 'CONFIRMED' or new.order_id is not null or coalesce(new.extra->>'orderId', '') <> '' then
    if r.enquiry_id is not null and r.stage not in ('converted', 'closed', 'excluded', 'cancelled') then
      update public.lead_recycle set stage = 'converted', due_at = null, updated_at = now(),
        history = history || jsonb_build_array(public.lr_ev('converted', null, new.cse_id, new.status, null)) where enquiry_id = new.id;
    end if;
    return new;
  end if;

  if new.status = 'DNC' then
    if r.enquiry_id is null then
      if new.cse_id like 'BDE-%' then
        insert into public.lead_recycle (enquiry_id, original_cse, current_cse, stage, reason, marked_at, history)
        values (new.id, new.cse_id, new.cse_id, 'closed', 'DNC', now(), jsonb_build_array(public.lr_ev('do not contact', null, new.cse_id, 'DNC', public.lr_last_note(new))));
      end if;
    elsif r.stage not in ('converted', 'closed') then
      update public.lead_recycle set stage = 'closed', due_at = null, reason = 'DNC', updated_at = now(),
        history = history || jsonb_build_array(public.lr_ev('do not contact', null, new.cse_id, 'DNC', public.lr_last_note(new))) where enquiry_id = new.id;
    end if;
    return new;
  end if;

  if r.enquiry_id is not null and r.stage in ('active', 'waiting') and new.cse_id is distinct from r.current_cse then
    -- the manager moved it by hand: the CRM stops moving it automatically
    update public.lead_recycle set stage = 'manual', due_at = null, current_cse = coalesce(new.cse_id, r.current_cse), updated_at = now(),
      history = history || jsonb_build_array(public.lr_ev('moved by hand', r.current_cse, new.cse_id, new.status, null)) where enquiry_id = new.id;
    return new;
  end if;

  if new.status = any(trig) then
    if not changed then return new; end if;
    cb := case when coalesce(new.extra->>'callbackAt', '') ~ '^\d{4}-\d{2}-\d{2}' then ((left(new.extra->>'callbackAt', 10))::date)::timestamp at time zone 'Asia/Kolkata' end;
    due := greatest(now(), coalesce(cb, now())) + make_interval(days => coalesce(c.wait_days, 3));
    if r.enquiry_id is null then
      if new.cse_id like 'BDE-%' then
        insert into public.lead_recycle (enquiry_id, original_cse, current_cse, stage, reason, note, callback_at, marked_at, due_at, history)
        values (new.id, new.cse_id, new.cse_id, 'waiting', new.status, public.lr_last_note(new), cb, now(), due,
                jsonb_build_array(public.lr_ev('marked', null, new.cse_id, new.status, public.lr_last_note(new))));
      end if;
    elsif r.stage in ('active', 'waiting') then
      update public.lead_recycle set stage = 'waiting', reason = new.status, note = public.lr_last_note(new), callback_at = cb, marked_at = now(), due_at = due, updated_at = now(),
        history = history || jsonb_build_array(public.lr_ev('marked', null, new.cse_id, new.status, public.lr_last_note(new))) where enquiry_id = new.id;
    end if;
  elsif changed and r.enquiry_id is not null and r.stage = 'waiting' then
    -- the consultant is working it again: no move while she does
    update public.lead_recycle set stage = 'active', due_at = null, updated_at = now(),
      history = history || jsonb_build_array(public.lr_ev('followed up again', null, new.cse_id, new.status, public.lr_last_note(new))) where enquiry_id = new.id;
  end if;
  return new;
end $fn$;

drop trigger if exists trg_lead_recycle on public.enquiries;
create trigger trg_lead_recycle after insert or update on public.enquiries for each row execute function public.lead_recycle_on_enq();

-- The scheduled move (pg_cron every 15 minutes). Runs one at a time (config row lock); each lead row is locked, so a lead is moved once.
create or replace function public.lead_recycle_run()
returns int language plpgsql security definer set search_path to 'public' as $fn$
declare c public.lead_recycle_cfg; r public.lead_recycle; e public.enquiries; why text; nxt text; staff text[]; n int := 0;
        ms bigint := (extract(epoch from now()) * 1000)::bigint; nm jsonb; had jsonb;
begin
  select * into c from public.lead_recycle_cfg where id = 1 for update;
  if c.id is null or not c.enabled then return 0; end if;
  select coalesce(jsonb_object_agg(s->>'id', s->>'name'), '{}'::jsonb) into nm from public.app_kv k, jsonb_array_elements(k.value->'staff') s where k.key = 'puttur';
  select array_agg(s->>'id' order by s->>'id') into staff
    from public.app_kv k, jsonb_array_elements(k.value->'staff') s
   where k.key = 'puttur' and s->>'role' = 'bde' and coalesce(s->>'left', '') = '' and coalesce(s->>'demo', '') <> 'true' and coalesce(s->>'removed', '') <> 'true'
     and not (c.off_staff @> to_jsonb(s->>'id'))
     and exists (select 1 from public.profiles p where p.role = 'cse' and p.active and p.staff_id = s->>'id');

  for r in select * from public.lead_recycle where stage = 'waiting' and due_at <= now() order by due_at for update skip locked loop
    select * into e from public.enquiries where id = r.enquiry_id;
    why := public.lr_why_not(e);
    if why is null and (e.status <> r.reason or e.cse_id is distinct from r.current_cse) then why := 'changed meanwhile'; end if;
    if why is not null then
      update public.lead_recycle set stage = case when why = 'converted' or why = 'customer has an order' then 'converted' when why = 'do not contact' then 'closed' else 'cancelled' end,
        due_at = null, note = why, updated_at = now(), history = history || jsonb_build_array(public.lr_ev('stopped', null, null, e.status, why)) where enquiry_id = r.enquiry_id;
      continue;
    end if;
    if r.hops >= c.max_cons then
      update public.lead_recycle set stage = 'review', due_at = null, updated_at = now(),
        history = history || jsonb_build_array(public.lr_ev('manager review', r.current_cse, null, e.status, 'Not converted after ' || r.hops || ' consultants')) where enquiry_id = r.enquiry_id;
      continue;
    end if;
    had := (select coalesce(jsonb_agg(x->'to'), '[]'::jsonb) from jsonb_array_elements(r.history) x where x->>'to' is not null);
    select x into nxt from unnest(staff) as u(x)
     where x <> r.original_cse and x <> r.current_cse and not (had @> to_jsonb(x))
     order by (x <= coalesce(c.last_pick, '')), x limit 1;
    if nxt is null then
      update public.lead_recycle set stage = 'review', due_at = null, updated_at = now(),
        history = history || jsonb_build_array(public.lr_ev('manager review', r.current_cse, null, e.status, 'No other consultant available')) where enquiry_id = r.enquiry_id;
      continue;
    end if;
    perform set_config('skz.recycle', '1', true);
    update public.enquiries set cse_id = nxt, status = 'NEW',
      extra = extra || jsonb_build_object('by', nxt, 'status', 'NEW', 'updatedAt', ms,
                'recycle', jsonb_build_object('from', r.current_cse, 'fromName', nm->>r.current_cse, 'original', r.original_cse, 'originalName', nm->>r.original_cse,
                                              'reason', r.reason, 'note', r.note, 'markedAt', r.marked_at, 'at', ms, 'n', r.hops + 1),
                'log', coalesce(extra->'log', '[]'::jsonb) || jsonb_build_array(jsonb_build_object('at', ms, 'by', 'SYSTEM', 'status', 'NEW',
                  'note', 'Reassigned automatically from ' || coalesce(nm->>r.current_cse, r.current_cse) || ' (' || r.reason || ', no conversion in ' || c.wait_days || ' days)', 'recycle', true)))
              || case when (extra->>'bde') is not null then jsonb_build_object('bde', nxt) else '{}'::jsonb end
              || case when (extra->>'cse') is not null then jsonb_build_object('cse', nxt) else '{}'::jsonb end
     where id = r.enquiry_id;
    perform set_config('skz.recycle', '0', true);
    update public.lead_recycle set stage = 'active', current_cse = nxt, hops = hops + 1, reassigned_at = now(), due_at = null, updated_at = now(),
      history = history || jsonb_build_array(public.lr_ev('reassigned', r.current_cse, nxt, r.reason, r.note)) where enquiry_id = r.enquiry_id;
    update public.lead_recycle_cfg set last_pick = nxt where id = 1; c.last_pick := nxt;
    n := n + 1;
  end loop;
  return n;
end $fn$;

-- Manager / management screen
create or replace function public.lead_recycle_list()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $fn$
begin
  if not (public.is_mgmt() or public.is_pmgr()) then raise exception 'Only the Puttur manager or management can see lead recycling.'; end if;
  return jsonb_build_object(
    'cfg', (select to_jsonb(c) - 'last_pick' from public.lead_recycle_cfg c where id = 1),
    'rows', coalesce((select jsonb_agg(to_jsonb(r) || jsonb_build_object('name', e.name, 'phone', e.phone, 'estatus', e.status, 'ecse', e.cse_id, 'created', e.created_at, 'brand', e.extra->>'brand') order by r.updated_at desc)
                      from public.lead_recycle r left join public.enquiries e on e.id = r.enquiry_id), '[]'::jsonb));
end $fn$;

create or replace function public.lead_recycle_act(p_id text, p_act text, p_note text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $fn$
declare r public.lead_recycle; e public.enquiries; who text := coalesce((select full_name from public.profiles where id = auth.uid()), 'Manager');
begin
  if not (public.is_mgmt() or public.is_pmgr()) then raise exception 'Only the Puttur manager or management can change lead recycling.'; end if;
  select * into e from public.enquiries where id = p_id;
  if e.id is null then raise exception 'Enquiry not found'; end if;
  select * into r from public.lead_recycle where enquiry_id = p_id for update;
  if p_act = 'exclude' then
    if r.enquiry_id is null then
      insert into public.lead_recycle (enquiry_id, original_cse, current_cse, stage, reason, marked_at, history)
      values (p_id, coalesce(e.cse_id, 'MGR'), coalesce(e.cse_id, 'MGR'), 'excluded', e.status, now(), jsonb_build_array(public.lr_ev('excluded by ' || who, null, null, e.status, p_note)));
    else
      update public.lead_recycle set stage = 'excluded', due_at = null, updated_at = now(), history = history || jsonb_build_array(public.lr_ev('excluded by ' || who, null, null, e.status, p_note)) where enquiry_id = p_id;
    end if;
  elsif p_act = 'include' and r.stage = 'excluded' then
    update public.lead_recycle set stage = 'active', updated_at = now(), history = history || jsonb_build_array(public.lr_ev('included again by ' || who, null, null, e.status, p_note)) where enquiry_id = p_id;
  elsif p_act = 'close' and r.enquiry_id is not null and r.stage in ('review', 'active', 'waiting', 'manual') then
    update public.lead_recycle set stage = 'closed', due_at = null, updated_at = now(), history = history || jsonb_build_array(public.lr_ev('closed by ' || who, null, null, e.status, p_note)) where enquiry_id = p_id;
  else
    raise exception 'Nothing to change.';
  end if;
  return (select to_jsonb(x) from public.lead_recycle x where enquiry_id = p_id);
end $fn$;

create or replace function public.lead_recycle_cfg_set(p_wait int, p_max int, p_off jsonb, p_enabled boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $fn$
begin
  if not (public.is_mgmt() or public.is_pmgr()) then raise exception 'Only the Puttur manager or management can change these settings.'; end if;
  update public.lead_recycle_cfg set wait_days = coalesce(p_wait, wait_days), max_cons = coalesce(p_max, max_cons),
    off_staff = coalesce(p_off, off_staff), enabled = coalesce(p_enabled, enabled), updated_at = now(), updated_by = auth.uid() where id = 1;
  return (select to_jsonb(c) - 'last_pick' from public.lead_recycle_cfg c where id = 1);
end $fn$;

revoke all on function public.lead_recycle_run() from public, anon, authenticated;
grant execute on function public.lead_recycle_list() to authenticated;
grant execute on function public.lead_recycle_act(text, text, text) to authenticated;
grant execute on function public.lead_recycle_cfg_set(int, int, jsonb, boolean) to authenticated;

-- every 15 minutes
select cron.unschedule(jobid) from cron.job where jobname = 'lead-recycle';
select cron.schedule('lead-recycle', '*/15 * * * *', 'select public.lead_recycle_run()');
