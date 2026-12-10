-- Run once in Supabase: SQL Editor → New query → paste → Run (after deploying the habby-reminders function).
-- 1) One-off reminders ("remind me to do the laundry at 19:00")
create table if not exists public.reminders (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  text       text not null,
  remind_at  timestamptz not null,
  task_date  date,
  task_id    text,
  sent_at    timestamptz,
  created_at timestamptz not null default now()
);
alter table public.reminders enable row level security;
create policy "own reminders" on public.reminders for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.reminders to authenticated;
grant select, insert, update, delete on public.reminders to service_role;
create index if not exists reminders_due on public.reminders (remind_at) where sent_at is null;

-- 2) Call the function every minute. Replace CRON_SECRET_VALUE with the same value you saved as the CRON_SECRET secret.
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('habby-reminders', '* * * * *', $$
  select net.http_post(
    url     := 'https://ltgysororssemrvkjdnl.supabase.co/functions/v1/habby-reminders',
    headers := '{"Content-Type": "application/json", "x-cron-secret": "CRON_SECRET_VALUE"}'::jsonb,
    body    := '{}'::jsonb
  );
$$);
-- To stop it later: select cron.unschedule('habby-reminders');
