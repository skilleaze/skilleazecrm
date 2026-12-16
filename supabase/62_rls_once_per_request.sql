-- 62 · hr_records / ad_days: check the login once per request, not once per row (safe to run twice)
-- Health check 16 Dec 2026 18:25 IST: the database ran out of capacity and restarted at 15:35 and 17:37 IST. Just before the
-- second one, ~16 open apps reloaded together for a new build and their full reads took 10-27 s each.
-- hr_read called hr_admin(branch) for every row (2,319 rows = 1.5 s and ~13,800 buffer reads per load), and ad_days a_write
-- (a FOR ALL policy, so it is also used for reads) called is_mgmt() / is_head() / my_agent() for every row (4,401 rows).
-- Same rules, same people, same rows: only each login check is wrapped in (select ...) so Postgres runs it once per request.
-- hr_admin(b) = is_mgmt() or (is_head() and b in ('cloud','all')) or (is_pmgr() and b in ('puttur','all')), written out below.
-- If hr_admin() is ever changed, change hr_read too.

alter policy hr_read on public.hr_records using (
  (select auth.uid()) is not null
  and (
    kind = any (array['holiday','announce','setting'])
    or person_key = (select my_pkey())
    or (kind <> 'seen' and (
         (select is_mgmt())
      or ((select is_head()) and branch in ('cloud','all'))
      or ((select is_pmgr()) and branch in ('puttur','all'))))
  )
);

alter policy a_write on public.ad_days
  using      ((select is_mgmt()) or (select is_head()) or agent_code = (select my_agent()))
  with check ((select is_mgmt()) or (select is_head()) or agent_code = (select my_agent()));
