-- 64 · Puttur payments: who may change a payment's check status (17 Dec 2026)
-- Safe to run again (create or replace).
--
-- Before: anyone who could save a Puttur order could move a payment's check status to anything
-- except confirmed / rejected / changes, so a consultant could clear it (it then counted as confirmed)
-- or move a rejected payment back to awaiting without leaving a record in the app.
--
-- Now, on Puttur orders, a login that cannot check payments (consultants) may only:
--   * resubmit a payment the manager sent back or rejected:  changes / rejected  ->  pending
--   * record a new payment that has no status yet:            (none)            ->  pending
-- Everything else (confirm, reject, send back, undo, clearing the status) stays with
-- management, operations and the Puttur manager (can_check_payments()).
-- Cloud orders are unchanged.

create or replace function public.guard_orders()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $fn$
declare ps text; pb text; ops text; opb text;
begin
  if tg_op='UPDATE' then
    if old.summary and not is_mgmt() then raise exception 'Sheet adjustment lines are read-only'; end if;
    if is_ops() and not is_head() and (new.status <> old.status or new.price <> old.price or new.paid <> old.paid or new.pay_status <> old.pay_status) then
      raise exception 'Operations can assign experts but cannot change order status or money';
    end if;
    if my_expert() is not null and (new.price <> old.price or new.paid <> old.paid or new.pay_status <> old.pay_status
        or new.agent_code is distinct from old.agent_code or new.name is distinct from old.name or new.phone is distinct from old.phone) then
      raise exception 'Experts can only update work status';
    end if;
    if not is_mgmt() and new.date <> old.date then raise exception 'Order date cannot be changed'; end if;
    ps := new.extra->>'proofStatus'; pb := new.extra->>'balanceProofStatus';
    ops := old.extra->>'proofStatus'; opb := old.extra->>'balanceProofStatus';
    if not can_check_payments() and (
         (ps is distinct from ops and ps in ('confirmed', 'rejected', 'changes'))
      or (pb is distinct from opb and pb in ('confirmed', 'rejected', 'changes'))) then
      raise exception 'Only management, operations or the Puttur manager can check payments';
    end if;
    -- 64: Puttur consultants may only resubmit (changes/rejected -> pending) or start a new check (none -> pending)
    if not can_check_payments() and coalesce(new.extra->>'branch', old.extra->>'branch') = 'puttur' then
      if ps is distinct from ops and not (ps = 'pending' and (ops is null or ops in ('changes', 'rejected'))) then
        raise exception 'Only the Puttur manager can change this payment''s check. Use Fix & resubmit payment.';
      end if;
      if pb is distinct from opb and not (pb = 'pending' and (opb is null or opb in ('changes', 'rejected'))) then
        raise exception 'Only the Puttur manager can change this balance payment''s check. Use Fix & resubmit payment.';
      end if;
    end if;
  end if;
  if tg_op='INSERT' then
    new.created_at := now();
    new.created_by := auth.uid();
    if not is_mgmt() then new.date := (now() at time zone 'Asia/Kolkata')::date; end if;
  end if;
  return new;
end $fn$;
