-- Run once in Supabase: SQL Editor → New query → paste → Run.
-- One row per person; the whole dashboard is stored as JSON in `data`.
create table if not exists public.dashboards (
  user_id    uuid primary key default auth.uid() references auth.users on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.dashboards enable row level security;

create policy "read own dashboard"   on public.dashboards for select using (auth.uid() = user_id);
create policy "insert own dashboard" on public.dashboards for insert with check (auth.uid() = user_id);
create policy "update own dashboard" on public.dashboards for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update on public.dashboards to authenticated;
-- New projects give no default grants; the bot and the reminders function use the secret key (service_role).
grant select, insert, update on public.dashboards to service_role;
