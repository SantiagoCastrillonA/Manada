-- Every minute pg_cron calls the send-reminders Edge Function through pg_net. URL and shared secret live in Vault
-- (read at run time, never stored in the repo). If either is missing the job selects zero rows and does nothing.
--
-- Load them once per environment (SQL editor / psql as postgres):
--   local: select vault.create_secret('http://host.docker.internal:54421/functions/v1/send-reminders', 'send_reminders_url');
--   prod:  select vault.create_secret('https://<project-ref>.supabase.co/functions/v1/send-reminders', 'send_reminders_url');
--   both:  select vault.create_secret('<same value as the CRON_SECRET function secret>', 'send_reminders_secret');
-- To rotate: select vault.update_secret(id, '<new value>') for the row in vault.secrets, and update CRON_SECRET too.
create extension if not exists pg_cron;
create extension if not exists pg_net;
create extension if not exists supabase_vault;

select cron.unschedule(jobid) from cron.job where jobname = 'send-reminders';

select cron.schedule(
  'send-reminders',
  '* * * * *',
  $job$
    select net.http_post(
      url := u.decrypted_secret,
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', s.decrypted_secret),
      body := '{}'::jsonb,
      timeout_milliseconds := 20000
    )
    from vault.decrypted_secrets u
    cross join vault.decrypted_secrets s
    where u.name = 'send_reminders_url' and s.name = 'send_reminders_secret'
  $job$
);
