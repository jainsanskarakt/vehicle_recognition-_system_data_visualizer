-- Schedule the Sheet→Supabase sync every 2 minutes with pg_cron.
-- Requires the pg_cron and pg_net extensions (enabled on Supabase by default).
-- The cron secret below must match the CRON_SECRET function secret.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Make the cron secret available to pg_cron jobs (they run as the postgres role).
alter role postgres in database postgres set app.settings.cron_secret = '7b4f9c6d18205ea3';

select cron.schedule(
  'sync-sheet-every-2m',
  '*/2 * * * *',
  $$select net.http_post(
      url := 'https://vkysyjrkzolmffvcgesf.supabase.co/functions/v1/sync-sheet',
      headers := jsonb_build_object(
        'Authorization', 'Bearer ' || current_setting('app.settings.cron_secret'),
        'Content-Type', 'application/json'
      ),
      body := '{}'
    )$$
);
