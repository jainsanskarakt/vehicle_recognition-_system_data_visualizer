-- Cron schedule for the Sheet→Supabase sync.
--
-- The pg_cron JOB itself is created via `supabase db query` so the
-- CRON_SECRET value is never committed to this repo. This migration
-- only ensures the required extensions exist and keeps the schedule
-- idempotent (see supabase/cron.sql for the full command shape).
--
-- Command to (re)create the job:
--   supabase db query --db-url <conn> --file <file-containing-cron.sql-with-secret>

create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule('sync-sheet-every-2m') where exists (
  select 1 from cron.job where jobname = 'sync-sheet-every-2m'
);
