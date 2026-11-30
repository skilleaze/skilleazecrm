-- 57 · Ad Spend Reconciliation (30 Nov 2026)
-- The Head of Operations saves Meta Ads Manager figures in app_kv key 'adRecon'.
-- Only management and the Head of Operations may read or change them.
-- Safe to run more than once.

create or replace function public.kv_may_write(k text)
 returns boolean
 language sql
 stable security definer
 set search_path to 'public'
as $fn$
  select case when k = 'adRecon' then is_mgmt() or is_head()
         else is_mgmt() or is_ops() or is_pmgr()
              or (k = 'puttur' and my_staff() is not null)
              or (k = 'issueSeen' and auth.uid() is not null)
              or (k = 'inv_' || auth.uid()::text) end
$fn$;

drop policy if exists kv_read on public.app_kv;
create policy kv_read on public.app_kv for select using (
  ((select auth.uid()) is not null) and (
    ((key !~~ 'inv\_%') and ((key <> all (array['salaryStatements','salaryStatementTotals','transferAcct','payroll','mktCloud','mktPuttur','adRecon']))
                             or is_mgmt() or is_head()
                             or (is_pmgr() and (key = any (array['payroll','mktPuttur'])))))
    or ((key ~~ 'inv\_%') and ((key = ('inv_' || (select auth.uid())::text)) or is_mgmt() or is_head() or is_pmgr()))
  )
);

drop policy if exists kv_write_safe on public.app_kv;
create policy kv_write_safe on public.app_kv for all
  using ((auth.uid() is not null) and (key <> all (array['payroll','salaryStatements','transferAcct','agentDeals','puttur','users','passwords','pwTemp','disabled','expertAgents','adRecon'])))
  with check ((auth.uid() is not null) and (key <> all (array['payroll','salaryStatements','transferAcct','agentDeals','puttur','users','passwords','pwTemp','disabled','expertAgents','adRecon'])));
