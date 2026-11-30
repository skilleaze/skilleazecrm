-- 56 · Copy enquiries that only exist in app_kv.puttur into the enquiries table (30 Nov 2026)
-- Safe to run more than once (only inserts ids the table does not have). Paste into Supabase → SQL Editor → Run.
--
-- Consultants' apps never wrote their enquiries to the enquiries table: live.js kept only the
-- consultant's "own" enquiries for saving and decided "own" from e.bde / e.cse, which enquiries never
-- have (they carry e.by). Their enquiries reached the table only when a management login re-saved the
-- whole list. On 30 Nov morning 79 new enquiries (all six consultants, 9:16–11:00 IST) were only in
-- app_kv.puttur. Screens showed them (they read both), the table — used by RLS, reports and checks — did not.
-- The app fix (live.js: own = bde || cse || by) stops this; this file copies any that are missing.
insert into public.enquiries (id, cse_id, name, phone, status, source, extra)
select x->>'id',
       case when coalesce(x->>'by', '') like 'BDE-%' then x->>'by' end,
       coalesce(x->>'name', ''), coalesce(x->>'phone', ''), coalesce(x->>'status', 'NEW'), x->>'source', x
  from public.app_kv, jsonb_array_elements(value->'enquiries') x
 where key = 'puttur' and coalesce(x->>'id', '') <> ''
   and not exists (select 1 from public.enquiries e where e.id = x->>'id')
on conflict (id) do nothing;
