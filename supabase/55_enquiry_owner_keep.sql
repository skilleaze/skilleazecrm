-- 55 · An enquiry never loses its Career Consultant (29 Nov 2026)
-- Safe to run more than once. Paste into Supabase → SQL Editor → Run.
-- (50, 52, 53 are reserved for files in docs/pending-sql/; 54 is written but not applied.)
--
-- Problem: a consultant only sees enquiries whose cse_id is hers (policy enq_read). The app sent
-- cse_id from e.bde / e.cse, which enquiries never carry — they carry e.by. A consultant's own
-- save was stamped by trg_stamp_enquiry_owner, but when the manager (or management) saved the
-- same enquiry — status change, note, convert — cse_id was written back as NULL. By 29 Nov 615
-- enquiries (all Nov, all ad leads) had no owner: missing from the consultant's own portal, still
-- counted for her in the manager's Business analysis (which reads e.by).
-- Fix: the trigger keeps the existing owner when a save sends none, and fills it from extra.by
-- (a BDE- id) for a new row; the orphaned rows get their owner back from extra.by.
-- Nothing else in the rows changes; no order or money is touched.

create or replace function public.stamp_enquiry_owner() returns trigger
language plpgsql security definer set search_path to 'public' as $fn$
declare me_staff text := (select staff_id from profiles where id = auth.uid() and role = 'cse' and active);
        by_staff text := case when coalesce(new.extra->>'by', '') like 'BDE-%' then new.extra->>'by' end;
begin
  if me_staff is not null then
    new.cse_id := me_staff;
  elsif new.cse_id is null then
    new.cse_id := coalesce(case when tg_op = 'UPDATE' then old.cse_id end, by_staff);
  end if;
  return new;
end $fn$;

-- give the orphaned enquiries their consultant back (owner = who added it)
update public.enquiries
   set cse_id = extra->>'by'
 where cse_id is null
   and coalesce(extra->>'by', '') like 'BDE-%';
