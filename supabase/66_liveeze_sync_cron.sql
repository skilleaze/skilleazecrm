-- 66 · Every 5 minutes copy the Puttur team's LIVEEZE orders/enquiries to the Liveeze admin (edge function liveeze-sync).
-- The app also calls it right after each LIVEEZE save; this job is the catch-up. Safe to run again.
create extension if not exists pg_net with schema extensions;
select cron.unschedule('liveeze-sync') where exists (select 1 from cron.job where jobname = 'liveeze-sync');
select cron.schedule('liveeze-sync', '*/5 * * * *', $fn$
  select net.http_post(
    url := 'https://rmtljlzvmdnfdazytyoj.supabase.co/functions/v1/liveeze-sync',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hq-key', (select k from public.site_bridge where id = 1)),
    body := '{}'::jsonb, timeout_milliseconds := 20000);
$fn$);
