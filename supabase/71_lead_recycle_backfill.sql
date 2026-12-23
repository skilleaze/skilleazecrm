-- 71 · Lead recycling backfill (owner approved 23 Dec 2026, 13:52 IST)
-- Puttur enquiries marked Not now / Rejected / No answer between 19 Dec and 23 Dec 13:47 IST
-- (before automatic recycling went live) are moved now to a second consultant, once.
-- Same rules as lead_recycle_run: same enquiry, status NEW, extra.recycle + SYSTEM log entry,
-- lead_recycle row with hops = 2, so a further "not converted" goes to Manager review.
-- Safe to run again: skips any enquiry that already has a lead_recycle row, changed status or owner,
-- or no longer passes lr_why_not. Excluded on purpose: ENQ-1797604887740 (c66, existing customer).
do $fn$
declare v record; e public.enquiries; why text; nm jsonb; ms bigint := (extract(epoch from now()) * 1000)::bigint;
        mk bigint; n int := 0; sk int := 0;
begin
  select coalesce(jsonb_object_agg(s->>'id', s->>'name'), '{}'::jsonb) into nm
    from public.app_kv k, jsonb_array_elements(k.value->'staff') s where k.key = 'puttur';
  for v in select * from (values
    ('ENQ-1797605658640', 'BDE-1793431333731', 'BDE-1793430496396', 'NOCALL'),
    ('ENQ-1797669727400', 'BDE-1793431333731', 'BDE-1793430624618', 'NOCALL'),
    ('ENQ-1797669791452', 'BDE-1793431333731', 'BDE-1793430716873', 'NOCALL'),
    ('ENQ-1797670210300', 'BDE-1793431333731', 'BDE-1793430807843', 'NOCALL'),
    ('ENQ-1797674268634', 'BDE-1793431333731', 'BDE-1793431518247', 'NOCALL'),
    ('ENQ-1797832913662', 'BDE-1793431333731', 'BDE-1797677136398', 'NOCALL'),
    ('ENQ-1797824465549', 'BDE-1793431333731', 'BDE-1793430496396', 'NOCALL'),
    ('ENQ-1797830412202', 'BDE-1793431333731', 'BDE-1793430624618', 'REJECTED'),
    ('ENQ-1797835843845', 'BDE-1793431333731', 'BDE-1793430716873', 'REJECTED'),
    ('ENQ-1797834935505', 'BDE-1793431333731', 'BDE-1793430807843', 'NOCALL'),
    ('ENQ-1797835874103', 'BDE-1793431333731', 'BDE-1793431518247', 'REJECTED'),
    ('ENQ-1797836994728', 'BDE-1793431333731', 'BDE-1797677136398', 'REJECTED'),
    ('ENQ-1797837580614', 'BDE-1793431333731', 'BDE-1793430496396', 'NOCALL'),
    ('ENQ-1797837649323', 'BDE-1793431333731', 'BDE-1793430624618', 'NOCALL'),
    ('ENQ-1797838549644', 'BDE-1793431333731', 'BDE-1793430716873', 'NOCALL'),
    ('ENQ-1797839646923', 'BDE-1793431333731', 'BDE-1793430807843', 'NOCALL'),
    ('ENQ-1797839821041', 'BDE-1793431333731', 'BDE-1793431518247', 'REJECTED'),
    ('ENQ-1797839858927', 'BDE-1793431333731', 'BDE-1797677136398', 'REJECTED'),
    ('ENQ-1797844677195', 'BDE-1793431333731', 'BDE-1793430496396', 'NOCALL'),
    ('ENQ-1797855000210', 'BDE-1793431333731', 'BDE-1793430624618', 'NOCALL'),
    ('ENQ-1797844980489', 'BDE-1793431333731', 'BDE-1793430716873', 'NOCALL'),
    ('ENQ-1797845205973', 'BDE-1793431333731', 'BDE-1793430807843', 'NOCALL'),
    ('ENQ-1797845802320', 'BDE-1793431333731', 'BDE-1793431518247', 'NOCALL'),
    ('ENQ-1797846107172', 'BDE-1793431333731', 'BDE-1797677136398', 'NOCALL'),
    ('ENQ-1797846213263', 'BDE-1793431333731', 'BDE-1793430496396', 'NOCALL'),
    ('ENQ-1797840135658', 'BDE-1793431333731', 'BDE-1793430624618', 'REJECTED'),
    ('ENQ-1797866937103', 'BDE-1793431333731', 'BDE-1793430716873', 'REJECTED'),
    ('ENQ-1797868268801', 'BDE-1793431333731', 'BDE-1793430807843', 'REJECTED'),
    ('ENQ-1797868631026', 'BDE-1793431333731', 'BDE-1793431518247', 'REJECTED'),
    ('ENQ-1797848565795', 'BDE-1793431333731', 'BDE-1797677136398', 'REJECTED'),
    ('ENQ-1797845777899', 'BDE-1793431333731', 'BDE-1793430496396', 'NOTNOW'),
    ('ENQ-1797910788337', 'BDE-1793431333731', 'BDE-1793430624618', 'REJECTED'),
    ('ENQ-1797910902804', 'BDE-1793431333731', 'BDE-1793430716873', 'NOCALL'),
    ('ENQ-1797910996353', 'BDE-1793431333731', 'BDE-1793430807843', 'REJECTED'),
    ('ENQ-1797911306497', 'BDE-1793431333731', 'BDE-1793431518247', 'NOCALL'),
    ('ENQ-1797939754652', 'BDE-1793431333731', 'BDE-1797677136398', 'REJECTED'),
    ('ENQ-1797998741789', 'BDE-1793431333731', 'BDE-1793430496396', 'REJECTED'),
    ('ENQ-1797437607846', 'BDE-1793431333731', 'BDE-1793430624618', 'REJECTED'),
    ('ENQ-1798004135639', 'BDE-1793431333731', 'BDE-1793430716873', 'REJECTED'),
    ('ENQ-1797597061759', 'BDE-1793430807843', 'BDE-1793431333731', 'NOTNOW'),
    ('ENQ-1797593861866', 'BDE-1793430807843', 'BDE-1793431333731', 'NOTNOW'),
    ('ENQ-1797662302327', 'BDE-1793430807843', 'BDE-1793431333731', 'REJECTED'),
    ('ENQ-1797832267573', 'BDE-1793430807843', 'BDE-1793431333731', 'NOTNOW'),
    ('ENQ-1797605591726', 'BDE-1793431518247', 'BDE-1793431333731', 'REJECTED'),
    ('ENQ-1797845574233', 'BDE-1793430624618', 'BDE-1793431333731', 'REJECTED'),
    ('ENQ-1797917711785', 'BDE-1793430496396', 'BDE-1793431518247', 'REJECTED'),
    ('ENQ-1797937288215', 'BDE-1793431518247', 'BDE-1797677136398', 'REJECTED'),
    ('ENQ-1797940284042', 'BDE-1793430624618', 'BDE-1793430807843', 'REJECTED'),
    ('ENQ-1797940865250', 'BDE-1793430624618', 'BDE-1793431333731', 'REJECTED'),
    ('ENQ-1797941045392', 'BDE-1793430624618', 'BDE-1793431518247', 'REJECTED'),
    ('ENQ-1797999684671', 'BDE-1793430624618', 'BDE-1797677136398', 'REJECTED'),
    ('ENQ-1797306566618', 'BDE-1793430807843', 'BDE-1793430496396', 'REJECTED'),
    ('ENQ-1797320888789', 'BDE-1793430807843', 'BDE-1793430624618', 'NOTNOW')
  ) t(id, old_cse, new_cse, st) loop
    select * into e from public.enquiries where id = v.id for update;
    why := public.lr_why_not(e);
    if e.id is null or why is not null or e.status <> v.st or e.cse_id is distinct from v.old_cse
       or exists (select 1 from public.lead_recycle where enquiry_id = v.id) then
      raise notice 'skip % (%)', v.id, coalesce(why, 'changed or already recycled'); sk := sk + 1; continue;
    end if;
    select max((l->>'at')::bigint) into mk from jsonb_array_elements(coalesce(e.extra->'log', '[]'::jsonb)) l where l->>'status' = e.status;
    perform set_config('skz.recycle', '1', true);
    update public.enquiries set cse_id = v.new_cse, status = 'NEW',
      extra = extra || jsonb_build_object('by', v.new_cse, 'status', 'NEW', 'updatedAt', ms,
                'recycle', jsonb_build_object('from', v.old_cse, 'fromName', nm->>v.old_cse, 'original', v.old_cse, 'originalName', nm->>v.old_cse,
                                              'reason', v.st, 'note', nullif(coalesce(e.note, ''), ''), 'markedAt', to_timestamp(mk / 1000.0), 'at', ms, 'n', 2, 'backfill', true),
                'log', coalesce(extra->'log', '[]'::jsonb) || jsonb_build_array(jsonb_build_object('at', ms, 'by', 'SYSTEM', 'status', 'NEW',
                  'note', 'Reassigned from ' || coalesce(nm->>v.old_cse, v.old_cse) || ' (' || v.st || ', not converted) · lead recycling start', 'recycle', true)))
              || case when (extra->>'bde') is not null then jsonb_build_object('bde', v.new_cse) else '{}'::jsonb end
              || case when (extra->>'cse') is not null then jsonb_build_object('cse', v.new_cse) else '{}'::jsonb end
     where id = v.id;
    perform set_config('skz.recycle', '0', true);
    insert into public.lead_recycle (enquiry_id, original_cse, current_cse, stage, reason, note, marked_at, due_at, reassigned_at, hops, history, updated_at)
    values (v.id, v.old_cse, v.new_cse, 'active', v.st, nullif(coalesce(e.note, ''), ''), to_timestamp(mk / 1000.0), null, now(), 2,
            jsonb_build_array(public.lr_ev('marked', v.old_cse, null, v.st, 'Marked before recycling went live'),
                              public.lr_ev('reassigned', v.old_cse, v.new_cse, v.st, 'Lead recycling start (owner approved)')), now());
    n := n + 1;
  end loop;
  raise notice 'moved %, skipped %', n, sk;
end $fn$;
