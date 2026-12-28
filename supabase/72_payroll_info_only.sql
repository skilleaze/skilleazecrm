-- 72 · Payroll is information only (owner, 26 Dec 2026)
-- Cloud Payroll "Mark paid" used to create a verified transfer "SAL-<month>-<expert>-<agent>" in the
-- paying sales agent's cash flow. Agents also record the same salary payment as their own Transfer,
-- so it was counted twice (e.g. ALPHA showed ~₹15,700 owed instead of ~₹5,000).
-- Now: only the agent's own verified Transfer records affect cash flow. Payroll keeps "paid from"
-- (agent + amount) for the CEOs' reference only.
-- 1) keep a copy of every payroll-created transfer (for audit / undo)
-- 2) remove them (devices drop them via deleted_rows / remember_delete)
-- 3) a trigger silently ignores any new SAL- transfer (old app versions still open)
-- Safe to run again.

create table if not exists public.transfers_payroll_backup (like public.transfers including defaults);
alter table public.transfers_payroll_backup add column if not exists removed_at timestamptz default now();
alter table public.transfers_payroll_backup enable row level security;

insert into public.transfers_payroll_backup
select t.*, now() from public.transfers t
where t.id like 'SAL-%' and not exists (select 1 from public.transfers_payroll_backup b where b.id = t.id);

delete from public.transfers where id like 'SAL-%';

create or replace function public.transfers_no_payroll() returns trigger language plpgsql as $fn$
begin
  if new.id like 'SAL-%' then return null; end if;  -- payroll never writes to agent cash flow
  return new;
end $fn$;
drop trigger if exists trg_a_transfers_no_payroll on public.transfers;
create trigger trg_a_transfers_no_payroll before insert or update on public.transfers
  for each row execute function public.transfers_no_payroll();
