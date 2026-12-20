-- 67 · Brandeeze orders added by the Puttur team (extra.brand = 'brandeeze') have no expert work either (same as 65 for Liveeze).
-- Without this, their (non-Skilleaze) service names map to 'cv' in svc_type(), so the order would count as an
-- open CV task and every expert linked to that consultant could read the customer's details.
-- Safe to run again.
create or replace function public.order_open_task(oid text)
 returns boolean
 language sql
 stable security definer
 set search_path to 'public'
as $fn$
  select exists (
    select 1
    from orders o cross join lateral unnest(coalesce(o.services, '{}'::text[])) s
    where o.id = oid
      and coalesce(o.extra->>'brand', '') not in ('liveeze', 'brandeeze')
      and o.status <> 'CLOSED' and coalesce(o.pay_status, '') <> 'REFUNDED'
      and not coalesce(o.summary, false) and o.date >= '2026-11-01'
      and not exists (select 1 from order_experts oe where oe.order_id = o.id and oe.service_type = svc_type(s))
      and coalesce(o.extra->'tst'->>svc_type(s), 'PENDING') = 'PENDING')
$fn$;
