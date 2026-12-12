-- 61 · Restore expert credit on 9 closed CV orders + one misspelt assignment (12 Dec 2026)
-- Found by the 12 Dec CV expert points audit. Points are worked out from the order's CV expert (extra.wx.cv,
-- else extra.expert); on these orders the CV slot was blank, so the closed work earned nobody points.
--  * 8 orders (2–8 Nov): the first expert gave the order back (CV slot blanked), a second expert picked it up
--    through the old pick-up flow, which only filled extra.expert, then closed it. Fixed since 9 Nov (claim_order).
--  * ALPHA-1794679141791: Muneeba closed the CV part on 26 Nov; on 4 Dec an expert app re-sent an old copy that
--    blanked her name (stopped from now on by SQL 50).
--  The expert written here is the one who closed the work, checked one by one in activity_log.
--  * SAN-1794807224485 (open): assigned to "FATHIMA.HANA", which is no login; the expert is FATHIMATH HANA.
-- Changes only the CV expert on these 10 orders. Status, dates, money and history are untouched.
-- Safe to run more than once (only fills a blank CV slot / fixes the misspelling).

alter table orders disable trigger trg_guard_orders;

update orders o
   set extra = jsonb_set(jsonb_set(o.extra, '{wx}',
                 coalesce(case when jsonb_typeof(o.extra->'wx') = 'object' then o.extra->'wx' end, '{}'::jsonb) || jsonb_build_object('cv', v.e)),
               '{expert}', to_jsonb(v.e))
  from (values ('DELTA-1793609079289', 'ZAHIR'), ('DELTA-1793608197541', 'ZAHIR'), ('DELTA-1793797024865', 'ZAHIR'),
               ('ALPHA-1793615467494', 'REEM'),  ('ALPHA-1793615798745', 'REEM'),  ('ALPHA-1793710374472', 'REEM'),
               ('SHO-1793711613102', 'SAZNA'),   ('SHO-1793859988471', 'BATHOOL'),  ('ALPHA-1794679141791', 'MUNEEBA')) v(id, e)
 where o.id = v.id and coalesce(o.extra->'wx'->>'cv', '') = '';

update orders
   set extra = jsonb_set(jsonb_set(extra, '{wx,cv}', '"FATHIMATH HANA"'), '{expert}', '"FATHIMATH HANA"')
 where id = 'SAN-1794807224485' and extra->'wx'->>'cv' = 'FATHIMA.HANA';

alter table orders enable trigger trg_guard_orders;

-- Check: select id, extra->'wx'->>'cv', extra->>'expert', status from orders where id in ('DELTA-1793609079289','DELTA-1793608197541','DELTA-1793797024865','ALPHA-1793615467494','ALPHA-1793615798745','ALPHA-1793710374472','SHO-1793711613102','SHO-1793859988471','ALPHA-1794679141791','SAN-1794807224485');
