-- Personal Life OS Complete Reproducible Schema (Multi-User with RLS)
create extension if not exists pgcrypto;

-- 1. profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  word_of_year text not null default 'STEADY',
  motto text,
  avatar_url text,
  timezone text not null default 'Asia/Tehran',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. user_preferences
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'dark_cinematic' check (theme in ('dark_cinematic', 'light_modern', 'system')),
  language text not null default 'fa' check (language in ('fa', 'en')),
  calendar_system text not null default 'jalali' check (calendar_system in ('jalali', 'gregorian')),
  timezone text not null default 'Asia/Tehran',
  water_goal integer not null default 8 check (water_goal between 1 and 24),
  sleep_goal_hours numeric(4,2) not null default 7.5,
  move_goal_minutes integer not null default 30,
  updated_at timestamptz not null default now()
);

-- 3. modules
create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slug text not null,
  title_fa text not null,
  title_en text not null,
  category text not null default 'core' check (category in ('core', 'fitness', 'law', 'content', 'finance', 'goals')),
  enabled boolean not null default true,
  position integer not null default 0,
  widget_size text not null default 'md' check (widget_size in ('sm', 'md', 'lg', 'full')),
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, slug)
);

-- 4. tasks
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  notes text,
  bucket text not null default 'morning' check (bucket in ('morning', 'afternoon', 'evening', 'backlog')),
  module_slug text not null default 'core',
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  completed boolean not null default false,
  completed_at timestamptz,
  due_at timestamptz,
  scheduled_date date,
  reminder_minutes integer check (reminder_minutes is null or reminder_minutes >= 0),
  source text not null default 'manual' check (source in ('manual', 'brain_dump')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. events
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  category text not null default 'general' check (category in ('general', 'fitness', 'law', 'content', 'finance', 'deep_work', 'personal')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  recurrence_rule text not null default 'none' check (recurrence_rule in ('none', 'daily', 'weekly', 'monthly')),
  reminder_minutes integer default 15 check (reminder_minutes is null or reminder_minutes >= 0),
  location text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_time_order check (ends_at >= starts_at)
);

-- 6. weekly_schedules (Saturday=0 to Friday=6)
create table if not exists public.weekly_schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null default 'deep_work',
  day_index integer not null check (day_index between 0 and 6),
  start_hour numeric(4,2) not null check (start_hour >= 0 and start_hour < 24),
  duration_hours numeric(4,2) not null default 1.0 check (duration_hours > 0 and duration_hours <= 16),
  week_start date not null,
  is_recurring boolean not null default false,
  event_id uuid references public.events(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. goals
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  parent_id uuid references public.goals(id) on delete cascade,
  title text not null,
  category text not null default 'core',
  progress integer not null default 0 check (progress between 0 and 100),
  target_date date,
  status text not null default 'active' check (status in ('active', 'completed', 'paused')),
  node_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. habits
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null default 'core',
  target_per_week integer not null default 7 check (target_per_week between 1 and 7),
  completed_dates jsonb not null default '[]'::jsonb,
  streak integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  category text not null default 'reminder' check (category in ('event', 'task', 'habit', 'summary', 'reminder', 'system')),
  is_read boolean not null default false,
  deep_link text not null default '/',
  source_key text,
  scheduled_for timestamptz,
  delivered_at timestamptz default now(),
  delivery_status text not null default 'delivered' check (delivery_status in ('pending', 'delivered', 'failed', 'cancelled')),
  attempt_count integer not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, source_key)
);

-- 10. push_subscriptions
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth_secret text not null,
  device_label text,
  user_agent text,
  platform text,
  active boolean not null default true,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, endpoint)
);

-- 11. notification_settings
create table if not exists public.notification_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  push_enabled boolean not null default false,
  in_app_enabled boolean not null default true,
  default_reminder_minutes integer not null default 15,
  daily_agenda_time time not null default '08:00:00',
  weekly_planning_reminder boolean not null default true,
  quiet_hours_start time,
  quiet_hours_end time,
  updated_at timestamptz not null default now()
);

-- Supporting tables: daily_checkins & module_entries
create table if not exists public.daily_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  checkin_date date not null,
  water_glasses integer not null default 0 check (water_glasses between 0 and 40),
  sleep_hours numeric(4,2) not null default 0 check (sleep_hours between 0 and 24),
  move_minutes integer not null default 0 check (move_minutes between 0 and 1440),
  mood integer check (mood between 1 and 5),
  energy integer check (energy between 1 and 5),
  reading_pages integer not null default 0 check (reading_pages between 0 and 2000),
  notes text,
  updated_at timestamptz not null default now(),
  unique (user_id, checkin_date)
);

create table if not exists public.module_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  module_slug text not null check (module_slug in ('fitness', 'law', 'content', 'finance')),
  title text not null,
  status text not null default 'active',
  metric_value numeric(14,2),
  metric_unit text,
  entry_date date not null default current_date,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_modules_user_pos on public.modules (user_id, position);
create index if not exists idx_tasks_user_date on public.tasks (user_id, scheduled_date, completed);
create index if not exists idx_tasks_user_due on public.tasks (user_id, due_at) where completed = false;
create index if not exists idx_events_user_starts on public.events (user_id, starts_at);
create index if not exists idx_weekly_user_week on public.weekly_schedules (user_id, week_start, day_index);
create index if not exists idx_weekly_schedules_event_id on public.weekly_schedules (event_id);
create index if not exists idx_goals_user_parent on public.goals (user_id, parent_id, node_order);
create index if not exists idx_goals_parent_id on public.goals (parent_id);
create index if not exists idx_habits_user_active on public.habits (user_id, active);
create index if not exists idx_notifications_user_unread on public.notifications (user_id, is_read, created_at desc);
create index if not exists idx_notifications_pending on public.notifications (delivery_status, scheduled_for) where delivery_status = 'pending';
create index if not exists idx_push_subs_user_active on public.push_subscriptions (user_id, active);
create index if not exists idx_daily_checkins_user_date on public.daily_checkins (user_id, checkin_date desc);
create index if not exists idx_module_entries_user_slug on public.module_entries (user_id, module_slug, entry_date desc);

-- RLS & Grants
alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.modules enable row level security;
alter table public.tasks enable row level security;
alter table public.events enable row level security;
alter table public.weekly_schedules enable row level security;
alter table public.goals enable row level security;
alter table public.habits enable row level security;
alter table public.notifications enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.notification_settings enable row level security;
alter table public.daily_checkins enable row level security;
alter table public.module_entries enable row level security;

revoke all on
  public.profiles, public.user_preferences, public.modules, public.tasks,
  public.events, public.weekly_schedules, public.goals, public.habits,
  public.notifications, public.push_subscriptions, public.notification_settings,
  public.daily_checkins, public.module_entries
from anon, public;

grant select, insert, update, delete on
  public.profiles, public.user_preferences, public.modules, public.tasks,
  public.events, public.weekly_schedules, public.goals, public.habits,
  public.notifications, public.push_subscriptions, public.notification_settings,
  public.daily_checkins, public.module_entries
to authenticated;

create policy "profiles_select_own" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "user_preferences_all_own" on public.user_preferences for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "modules_all_own" on public.modules for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "tasks_all_own" on public.tasks for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "events_all_own" on public.events for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "weekly_schedules_all_own" on public.weekly_schedules for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "goals_all_own" on public.goals for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "habits_all_own" on public.habits for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "notifications_all_own" on public.notifications for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "push_subscriptions_all_own" on public.push_subscriptions for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "notification_settings_all_own" on public.notification_settings for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "daily_checkins_all_own" on public.daily_checkins for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "module_entries_all_own" on public.module_entries for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Auto-initialize each new user on signup
create or replace function public.handle_new_life_os_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, word_of_year, timezone)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1)),
    'STEADY',
    'Asia/Tehran'
  )
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id, theme, language, calendar_system, timezone)
  values (new.id, 'dark_cinematic', 'fa', 'jalali', 'Asia/Tehran')
  on conflict (user_id) do nothing;

  insert into public.notification_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.modules (user_id, slug, title_fa, title_en, category, enabled, position, widget_size)
  values
    (new.id, 'today', 'برنامه امروز', 'Today''s Plan', 'core', true, 1, 'lg'),
    (new.id, 'brain_dump', 'تخلیه ذهن', 'Clear Your Head', 'core', true, 2, 'md'),
    (new.id, 'habits', 'عادت‌ها و وضعیت روزانه', 'Habits & Check-in', 'core', true, 3, 'md'),
    (new.id, 'weekly', 'برنامه‌ریز هفتگی', 'Weekly Planner', 'core', true, 4, 'full'),
    (new.id, 'goals', 'نقشه اهداف', 'Goals Map', 'goals', true, 5, 'lg'),
    (new.id, 'year_dots', 'نمای سال در یک نگاه', 'Year in Dots', 'core', true, 6, 'full'),
    (new.id, 'fitness', 'ورزش و تندرستی', 'Fitness & Athletics', 'fitness', true, 7, 'md'),
    (new.id, 'law', 'مطالعه حقوق', 'Law & Legal Study', 'law', true, 8, 'md'),
    (new.id, 'content', 'تولید محتوا', 'Content Studio', 'content', true, 9, 'md'),
    (new.id, 'finance', 'مالی و بودجه', 'Finance & Cashflow', 'finance', true, 10, 'md')
  on conflict (user_id, slug) do nothing;

  return new;
end;
$$;

revoke execute on function public.handle_new_life_os_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_life_os on auth.users;
create trigger on_auth_user_created_life_os
  after insert on auth.users
  for each row execute function public.handle_new_life_os_user();

-- Idempotent reminder queue generator
create or replace function public.enqueue_due_reminders()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  inserted_count integer := 0;
  ev_rows integer := 0;
  task_rows integer := 0;
begin
  with due_events as (
    select
      e.user_id, e.id as event_id, e.title, e.starts_at,
      coalesce(e.reminder_minutes, ns.default_reminder_minutes, 15) as rem_min
    from public.events e
    left join public.notification_settings ns on ns.user_id = e.user_id
    where e.starts_at > now() - interval '2 minutes'
      and e.starts_at <= now() + make_interval(mins => coalesce(e.reminder_minutes, ns.default_reminder_minutes, 15))
  )
  insert into public.notifications (user_id, title, body, category, deep_link, source_key, scheduled_for, delivery_status)
  select
    de.user_id, de.title, 'Upcoming event reminder (' || de.rem_min || ' min)', 'event', '/?tab=weekly',
    'event:' || de.event_id::text || ':' || to_char(de.starts_at at time zone 'UTC', 'YYYYMMDDHH24MI'),
    de.starts_at - make_interval(mins => de.rem_min), 'pending'
  from due_events de
  on conflict (user_id, source_key) do nothing;

  get diagnostics ev_rows = row_count;

  with due_tasks as (
    select
      t.user_id, t.id as task_id, t.title, t.due_at,
      coalesce(t.reminder_minutes, ns.default_reminder_minutes, 15) as rem_min
    from public.tasks t
    left join public.notification_settings ns on ns.user_id = t.user_id
    where t.completed = false and t.due_at is not null
      and t.due_at > now() - interval '2 minutes'
      and t.due_at <= now() + make_interval(mins => coalesce(t.reminder_minutes, ns.default_reminder_minutes, 15))
  )
  insert into public.notifications (user_id, title, body, category, deep_link, source_key, scheduled_for, delivery_status)
  select
    dt.user_id, dt.title, 'Task deadline reminder (' || dt.rem_min || ' min)', 'task', '/?tab=overview',
    'task:' || dt.task_id::text || ':' || to_char(dt.due_at at time zone 'UTC', 'YYYYMMDDHH24MI'),
    dt.due_at - make_interval(mins => dt.rem_min), 'pending'
  from due_tasks dt
  on conflict (user_id, source_key) do nothing;

  get diagnostics task_rows = row_count;
  inserted_count := ev_rows + task_rows;
  return inserted_count;
end;
$$;

revoke execute on function public.enqueue_due_reminders() from public, anon, authenticated;

-- Realtime publication
do $$
declare
  t text;
begin
  foreach t in array array['tasks','events','weekly_schedules','goals','habits','daily_checkins','notifications','modules','user_preferences','module_entries']
  loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then
      null;
    end;
  end loop;
end;
$$;
