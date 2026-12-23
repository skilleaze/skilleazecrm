-- 69 · 23 Dec 2026 (owner) · APPLIED 23 Dec: Saudath Haseena has ONE login (haseena) and ONE expert code (SAUDATH HASEENA).
-- The team list (app_kv.users) had login "haseena" under the old short code HASEENA ("Haseena"), so assignment lists offered a
-- second expert; orders assigned to it left her queue until the health check moved them. The unused duplicate login
-- saudath.haseena (switched off, never signed in, no records) was deleted. Safe to run twice.
begin;
alter table app_kv disable trigger trg_kv_guard;
update app_kv set value = (
  select jsonb_agg(case when u->>'username' = 'haseena' then u || jsonb_build_object('id', 'SAUDATH HASEENA', 'name', 'Saudath Haseena') else u end order by n)
  from jsonb_array_elements(value) with ordinality as t(u, n) where u->>'username' is distinct from 'saudath.haseena')
where key = 'users';
update app_kv set value = value - 'HASEENA' where key = 'expertAgents' and (value->'HASEENA') is not null;
alter table app_kv enable trigger trg_kv_guard;
insert into expert_agents (expert_code, agent_code) select 'SAUDATH HASEENA', agent_code from expert_agents where expert_code = 'HASEENA' on conflict do nothing;
delete from expert_agents where expert_code = 'HASEENA';
delete from auth.users where id = 'dbcc0f04-cb93-472b-bc46-d96370e0b4a0'
  and not exists (select 1 from profiles where id = 'dbcc0f04-cb93-472b-bc46-d96370e0b4a0' and (active or username <> 'saudath.haseena'));
commit;
