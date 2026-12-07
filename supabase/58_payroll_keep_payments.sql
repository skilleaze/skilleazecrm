-- 58 · Puttur payroll: never lose a salary payment, a salary-setting revision, a company account or an account entry (7 Dec 2026)
-- The app saves the whole app_kv 'payroll' value at once. If two people save at the same time,
-- the later save could drop a payment the other one just recorded. This trigger merges
-- payroll.putturPay.pays, .moves, .accts and .struct[*] by id, so records are only ever added
-- (a reversed payment or entry keeps its "void" mark). Safe to run more than once.

create or replace function public.payroll_keep_records()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $fn$
declare
  op jsonb; np jsonb; pays jsonb; st jsonb; k text; mv jsonb; ac jsonb;
begin
  if new.key <> 'payroll' or old.value is null then return new; end if;
  op := old.value->'putturPay';
  if op is null or jsonb_typeof(op) <> 'object' then return new; end if;
  np := coalesce(new.value->'putturPay', '{}'::jsonb);

  -- payments: union by id; a version with "void" wins over one without
  select coalesce(jsonb_agg(z.p order by z.p->>'date', z.p->>'id'), '[]'::jsonb) into pays
  from (
    select distinct on (x.p->>'id') x.p
    from (
      select t.p, 1 as src from jsonb_array_elements(case when jsonb_typeof(np->'pays') = 'array' then np->'pays' else '[]'::jsonb end) t(p)
      union all
      select t.p, 2 as src from jsonb_array_elements(case when jsonb_typeof(op->'pays') = 'array' then op->'pays' else '[]'::jsonb end) t(p)
    ) x
    where (x.p->>'id') is not null
    order by x.p->>'id', ((x.p->>'void') is not null) desc, x.src
  ) z;
  np := jsonb_set(np, array['pays'], pays);

  -- account entries: union by id; a reversed version wins
  select coalesce(jsonb_agg(z.p order by z.p->>'date', z.p->>'id'), '[]'::jsonb) into mv
  from (
    select distinct on (x.p->>'id') x.p
    from (
      select t.p, 1 as src from jsonb_array_elements(case when jsonb_typeof(np->'moves') = 'array' then np->'moves' else '[]'::jsonb end) t(p)
      union all
      select t.p, 2 as src from jsonb_array_elements(case when jsonb_typeof(op->'moves') = 'array' then op->'moves' else '[]'::jsonb end) t(p)
    ) x
    where (x.p->>'id') is not null
    order by x.p->>'id', ((x.p->>'void') is not null) desc, x.src
  ) z;
  np := jsonb_set(np, array['moves'], mv);

  -- company accounts: union by id; the version being saved wins (edits keep their own history)
  select coalesce(jsonb_agg(z.p order by (z.p->>'at')::numeric nulls first, z.p->>'id'), '[]'::jsonb) into ac
  from (
    select distinct on (x.p->>'id') x.p
    from (
      select t.p, 1 as src from jsonb_array_elements(case when jsonb_typeof(np->'accts') = 'array' then np->'accts' else '[]'::jsonb end) t(p)
      union all
      select t.p, 2 as src from jsonb_array_elements(case when jsonb_typeof(op->'accts') = 'array' then op->'accts' else '[]'::jsonb end) t(p)
    ) x
    where (x.p->>'id') is not null
    order by x.p->>'id', x.src
  ) z;
  np := jsonb_set(np, array['accts'], ac);

  -- salary-setting revisions: union by id per employee
  st := case when jsonb_typeof(np->'struct') = 'object' then np->'struct' else '{}'::jsonb end;
  if jsonb_typeof(op->'struct') = 'object' then
    for k in select jsonb_object_keys(op->'struct') loop
      st := jsonb_set(st, array[k], (
        select coalesce(jsonb_agg(y.r order by y.r->>'from', (y.r->>'at')::numeric), '[]'::jsonb)
        from (
          select distinct on (x.r->>'id') x.r
          from (
            select t.r, 1 as src from jsonb_array_elements(case when jsonb_typeof(st->k) = 'array' then st->k else '[]'::jsonb end) t(r)
            union all
            select t.r, 2 as src from jsonb_array_elements(case when jsonb_typeof(op->'struct'->k) = 'array' then op->'struct'->k else '[]'::jsonb end) t(r)
          ) x
          where (x.r->>'id') is not null
          order by x.r->>'id', x.src
        ) y), true);
    end loop;
  end if;
  np := jsonb_set(np, array['struct'], st);

  new.value := jsonb_set(new.value, array['putturPay'], np, true);
  return new;
end
$fn$;

drop trigger if exists trg_payroll_keep on public.app_kv;
create trigger trg_payroll_keep before update on public.app_kv
  for each row execute function public.payroll_keep_records();
