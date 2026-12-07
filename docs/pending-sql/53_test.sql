
do $t$
declare r text := ''; x text; n int;
begin

create or replace function public.prune_tst_services() returns trigger
language plpgsql set search_path = public as $fn$
declare
  ty text[]; m jsonb; ov text; nowms numeric := floor(extract(epoch from clock_timestamp()) * 1000);
  rk jsonb := '{"PENDING":0,"DRAFT SHARED":1,"REVISION":2,"CV SUBMITTED":3,"CLOSED":4}'::jsonb;
begin
  if coalesce(jsonb_typeof(new.extra->'tst'), '') <> 'object'
     or coalesce(jsonb_typeof(new.extra->'services'), '') <> 'array'
     or jsonb_array_length(new.extra->'services') = 0 then
    return new;
  end if;
  select array_agg(distinct case
           when s = 'INTERVIEW TRAINING SESSION' then 'interview'
           when s = 'LINKEDIN OPTIMIZATION' then 'linkedin'
           when s = 'PORTFOLIO WEBSITE' then 'portfolio'
           when s in ('JOB PORTAL OPTIMISATION', 'NAUKRI OPTIMISATION', 'INDEED OPTIMISATION') then 'jobportal'
           else 'cv' end)
    into ty from jsonb_array_elements_text(new.extra->'services') s;
  select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) into m
    from jsonb_each(new.extra->'tst') e(k, v) where k = any(ty);
  if m = (new.extra->'tst') or m = '{}'::jsonb then return new; end if;

  new.extra := jsonb_set(new.extra, '{tst}', m);
  select v into ov from jsonb_each_text(m) t(k, v) order by (rk->>v)::int nulls first limit 1;
  if ov is null or (rk->ov) is null then return new; end if;
  if (rk->>ov)::int > coalesce((rk->>new.status)::int, -1) then
    new.status := ov;
    if (new.extra->'status') is not null then new.extra := jsonb_set(new.extra, '{status}', to_jsonb(ov)); end if;
    if (rk->>ov)::int >= 3 and coalesce(new.extra->>'submitAt', '') in ('', '0') then
      new.extra := jsonb_set(new.extra, '{submitAt}', to_jsonb(nowms));
    end if;
    if ov = 'CLOSED' and coalesce(new.extra->>'closeAt', '') in ('', '0') then
      new.extra := jsonb_set(new.extra, '{closeAt}', to_jsonb(nowms));
    end if;
  end if;
  return new;
end $fn$;

drop trigger if exists trg_h_prune_tst on public.orders;
create trigger trg_h_prune_tst before update on public.orders
  for each row execute function public.prune_tst_services();

alter table public.orders disable trigger trg_guard_orders;
update public.orders set extra = extra
 where id in ('SIGMA-1794924415055', 'WAU-1793944796085', 'DJANDJA-1796104519945', 'DIGAMMA-1796222617516') and date >= '2026-11-02';
alter table public.orders enable trigger trg_guard_orders;
  r := r || E'\nREPAIR: ' || (select id||' '||status||' '||coalesce(extra->>'status','-')||' '||coalesce((extra->'tst')::text,'-') from orders where id='SIGMA-1794924415055') || ' | ' || (select id||' '||status||' '||coalesce(extra->>'status','-')||' '||coalesce((extra->'tst')::text,'-') from orders where id='WAU-1793944796085') || ' | ' || (select id||' '||status||' '||coalesce(extra->>'status','-')||' '||coalesce((extra->'tst')::text,'-') from orders where id='DJANDJA-1796104519945');
  begin perform set_config('request.jwt.claims', '{"sub":"85b1f95a-17e7-4774-bc0d-d46bb06daa8a","role":"authenticated"}', true); execute 'set local role authenticated'; perform set_task_status('DJANDJA-1796104519945','CV SUBMITTED',null,array['cv']); execute 'reset role'; r := r || E'\nC sazna DJANDJA ok: ' || (select id||' '||status||' '||coalesce(extra->>'status','-')||' '||coalesce((extra->'tst')::text,'-') from orders where id='DJANDJA-1796104519945');
  exception when others then execute 'reset role'; r := r || E'\nC FAIL ' || sqlerrm; end;
  begin perform set_config('request.jwt.claims', '{"sub":"c5906232-d88f-460d-b72d-96430d35ecfb","role":"authenticated"}', true); execute 'set local role authenticated'; perform set_task_status('SIGMA-1794924415055','CV SUBMITTED',null,array['cv']); execute 'reset role'; r := r || E'\nD hafsath SIGMA ok: ' || (select id||' '||status||' '||coalesce(extra->>'status','-')||' '||coalesce((extra->'tst')::text,'-') from orders where id='SIGMA-1794924415055');
  exception when others then execute 'reset role'; r := r || E'\nD FAIL ' || sqlerrm; end;
  begin perform set_config('request.jwt.claims', '{"sub":"85b1f95a-17e7-4774-bc0d-d46bb06daa8a","role":"authenticated"}', true); execute 'set local role authenticated'; perform set_task_status('SAMPI-1796306091261','CV SUBMITTED','cv',array['cv','linkedin']); execute 'reset role'; r := r || E'\nE sazna combined ok: ' || (select id||' '||status||' '||coalesce(extra->>'status','-')||' '||coalesce((extra->'tst')::text,'-') from orders where id='SAMPI-1796306091261');
  exception when others then execute 'reset role'; r := r || E'\nE FAIL ' || sqlerrm; end;
  begin perform set_config('request.jwt.claims', '{"sub":"b1862e59-0eaf-43a8-9d5b-f13dfe60a263","role":"authenticated"}', true); execute 'set local role authenticated'; update orders set extra = jsonb_set(extra,'{services}','["ATS CV","COVER LETTER"]'::jsonb) where id='SAMPI-1796306091261'; get diagnostics n = row_count; execute 'reset role'; r := r || E'\nF sampi removes LinkedIn rows=' || n || ': ' || (select id||' '||status||' '||coalesce(extra->>'status','-')||' '||coalesce((extra->'tst')::text,'-') from orders where id='SAMPI-1796306091261');
  exception when others then execute 'reset role'; r := r || E'\nF FAIL ' || sqlerrm; end;
  begin perform set_config('request.jwt.claims', '{"sub":"b1862e59-0eaf-43a8-9d5b-f13dfe60a263","role":"authenticated"}', true); execute 'set local role authenticated'; update orders set extra = extra || '{"hcTest":"1"}'::jsonb where id='SAMPI-1795058881172'; get diagnostics n = row_count; execute 'reset role'; r := r || E'\nG sampi plain edit rows=' || n || ': ' || (select id||' '||status||' '||coalesce(extra->>'status','-')||' '||coalesce((extra->'tst')::text,'-') from orders where id='SAMPI-1795058881172');
  exception when others then execute 'reset role'; r := r || E'\nG FAIL ' || sqlerrm; end;
  begin perform set_config('request.jwt.claims', '{"sub":"ed3f49e5-f389-481b-9928-df1f536e3efd","role":"authenticated"}', true); execute 'set local role authenticated'; perform set_task_status('DIGAMMA-1796222617516','CV SUBMITTED',null,array['cv']); execute 'reset role'; r := r || E'\nH shannon DIGAMMA ok: ' || (select id||' '||status||' '||coalesce(extra->>'status','-')||' '||coalesce((extra->'tst')::text,'-') from orders where id='DIGAMMA-1796222617516');
  exception when others then execute 'reset role'; r := r || E'\nH FAIL ' || sqlerrm; end;
  raise exception 'TEST RESULTS (forced rollback): %', r;
end $t$;
