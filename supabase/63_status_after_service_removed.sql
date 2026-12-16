-- 63 · Overall status follows when a service is removed from an order (16 Dec 2026)
--
-- Problem: when a service is removed (e.g. LinkedIn taken off "ATS CV + Cover letter + LinkedIn"), the app already
-- drops that service's entry from extra.tst and leaves the overall status to trg_h_prune_tst (SQL 60). That trigger
-- stopped early when there was nothing left to drop, so the overall status stayed at the removed service's PENDING.
-- Found on SAMPI-1797322884392 (CV part = REVISION, order = PENDING).
--
-- Fix: the trigger also moves the overall status forward when this save removed a service and every remaining
-- service has its own status. Nothing else changes; status still only moves forward here.
-- Safe to run twice.

create or replace function public.prune_tst_services() returns trigger
language plpgsql set search_path = public as $fn$
declare
  ty text[]; oty text[]; m jsonb; ov text; nowms numeric := floor(extract(epoch from clock_timestamp()) * 1000);
  rk jsonb := '{"PENDING":0,"DRAFT SHARED":1,"REVISION":2,"CV SUBMITTED":3,"CLOSED":4}'::jsonb;
begin
  if coalesce(jsonb_typeof(new.extra->'tst'), '') <> 'object'
     or coalesce(jsonb_typeof(new.extra->'services'), '') <> 'array'
     or jsonb_array_length(new.extra->'services') = 0 then
    return new;
  end if;
  select array_agg(distinct svc_type(s)) into ty from jsonb_array_elements_text(new.extra->'services') s;
  select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) into m
    from jsonb_each(new.extra->'tst') e(k, v) where k = any(ty);
  if m = '{}'::jsonb then return new; end if;
  if m = (new.extra->'tst') then
    -- 63: the app already dropped the entry; carry on only if this save removed a service
    -- and every service still on the order has its own status
    if (new.extra->'services') is not distinct from (old.extra->'services')
       or coalesce(jsonb_typeof(old.extra->'services'), '') <> 'array' then return new; end if;
    select array_agg(distinct svc_type(s)) into oty from jsonb_array_elements_text(old.extra->'services') s;
    if oty is null or oty <@ ty
       or exists (select 1 from unnest(ty) t where (m->>t) is null) then return new; end if;
  end if;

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

-- One-time repair: the CV part was moved to Revision by its expert (activity_log 595873, 16 Dec 20:56 IST),
-- then LinkedIn was removed (595902, 21:02 IST) and the order stayed at PENDING.
update orders set status = 'REVISION', extra = jsonb_set(extra, '{status}', '"REVISION"'::jsonb)
where id = 'SAMPI-1797322884392' and status = 'PENDING'
  and extra->'tst' = '{"cv": "REVISION"}'::jsonb and extra->'services' = '["ATS CV", "COVER LETTER"]'::jsonb;

-- Check (should return no rows): orders whose only service status differs from the order status
-- select o.id from orders o, lateral (select count(*) c, max(value) v from jsonb_each_text(o.extra->'tst')) t
--  where o.date >= '2026-11-02' and jsonb_typeof(o.extra->'tst') = 'object' and t.c = 1 and t.v <> o.status;
