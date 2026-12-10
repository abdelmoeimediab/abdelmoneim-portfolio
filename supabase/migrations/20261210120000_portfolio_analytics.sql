-- Visitor analytics for the portfolio (2026-12-10).
-- * portfolio_analytics: raw anonymous events. Visitors (anon) may only INSERT, and only these columns; nothing
--   personal is stored (no IP, no user agent, no full referrer URL: only a short source name like "linkedin").
-- * portfolio_analytics_daily: tiny per-day rollup kept forever, so "All time" still works after raw rows are purged.
-- * portfolio_analytics_summary(days): the admin dashboard's single read; only the account in portfolio_admins.
-- * pg_cron job 'portfolio-analytics-cleanup' (daily 01:15 UTC): rolls up raw rows older than 60 days, deletes them,
--   and caps the raw table at 300k rows, so analytics stay a few MB at most on the free plan.
-- Live visitors use Supabase Realtime Presence (channel "portfolio-live") and write no rows at all.

create table if not exists public.portfolio_analytics (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event text not null check (event in ('visit', 'view', 'time')),
  visitor_id text not null check (visitor_id ~ '^[A-Za-z0-9_-]{8,40}$'),
  session_id text not null check (session_id ~ '^[A-Za-z0-9_-]{8,40}$'),
  page text not null check (page in ('home', 'work', 'experience', 'contact', 'client', 'rig', 'identity', 'project')),
  company text check (company ~ '^[a-z0-9-]{1,80}$'),
  project text check (project ~ '^[A-Za-z0-9_-]{1,80}$'),
  category text check (category ~ '^[a-z0-9-]{1,40}$'),
  seconds integer not null default 0 check (seconds between 0 and 1800),
  lang text check (lang in ('en', 'ar')),
  device text check (device in ('mobile', 'tablet', 'desktop')),
  source text check (source ~ '^[a-z0-9.-]{1,60}$')
);
create index if not exists portfolio_analytics_created_at_idx on public.portfolio_analytics (created_at);
create index if not exists portfolio_analytics_visit_session_idx on public.portfolio_analytics (session_id) where event = 'visit';
alter table public.portfolio_analytics enable row level security;

-- Column-level grants: anon can insert only the data columns (not id / created_at) and can never read.
revoke all on public.portfolio_analytics from anon, authenticated;
grant insert (event, visitor_id, session_id, page, company, project, category, seconds, lang, device, source)
  on public.portfolio_analytics to anon;
grant select on public.portfolio_analytics to authenticated;

drop policy if exists "anon insert events" on public.portfolio_analytics;
create policy "anon insert events" on public.portfolio_analytics for insert to anon
  with check (event is not null);
drop policy if exists "admin read events" on public.portfolio_analytics;
create policy "admin read events" on public.portfolio_analytics for select to authenticated
  using ((select public.is_portfolio_admin()));

create table if not exists public.portfolio_analytics_daily (
  day date not null,
  dim text not null,
  key text not null default '',
  n bigint not null default 0,
  seconds bigint not null default 0,
  primary key (day, dim, key)
);
alter table public.portfolio_analytics_daily enable row level security;
revoke all on public.portfolio_analytics_daily from anon, authenticated;
grant select on public.portfolio_analytics_daily to authenticated;
drop policy if exists "admin read daily" on public.portfolio_analytics_daily;
create policy "admin read daily" on public.portfolio_analytics_daily for select to authenticated
  using ((select public.is_portfolio_admin()));

-- Facts per Cairo day from raw rows in [from_ts, to_ts). Same shape as portfolio_analytics_daily.
create or replace function public.portfolio_analytics_facts(from_ts timestamptz, to_ts timestamptz)
returns table (day date, dim text, key text, n bigint, seconds bigint)
language sql stable set search_path = ''
as $$
  with a as (
    select (created_at at time zone 'Africa/Cairo')::date as d, * from public.portfolio_analytics
    where created_at >= from_ts and created_at < to_ts
  )
  select d, 'visits', '', count(*), 0 from a where event = 'visit' group by d
  union all select d, 'visitors', '', count(distinct visitor_id), 0 from a where event = 'visit' group by d
  union all select d, 'time', '', 0, sum(seconds) from a where event = 'time' group by d
  union all select d, 'source', coalesce(source, 'direct'), count(*), 0 from a where event = 'visit' group by d, 2, 3
  union all select d, 'device', coalesce(device, 'desktop'), count(*), 0 from a where event = 'visit' group by d, 2, 3
  union all select d, 'lang', coalesce(lang, 'en'), count(*) filter (where event = 'view'), sum(seconds) filter (where event = 'time')
    from a where event in ('view', 'time') group by d, 2, 3
  union all select d, 'page', page, count(*) filter (where event = 'view'), sum(seconds) filter (where event = 'time')
    from a where event in ('view', 'time') group by d, 2, 3
  union all select d, 'company', company, count(*) filter (where event = 'view' and page = 'client'), coalesce(sum(seconds) filter (where event = 'time'), 0)
    from a where company is not null and event in ('view', 'time') group by d, 2, 3
  union all select d, 'project', project, count(*) filter (where event = 'view'), coalesce(sum(seconds) filter (where event = 'time'), 0)
    from a where project is not null and event in ('view', 'time') group by d, 2, 3
  union all select d, 'category', category, count(*) filter (where event = 'view'), coalesce(sum(seconds) filter (where event = 'time'), 0)
    from a where category is not null and event in ('view', 'time') group by d, 2, 3
$$;
revoke all on function public.portfolio_analytics_facts(timestamptz, timestamptz) from public, anon;
grant execute on function public.portfolio_analytics_facts(timestamptz, timestamptz) to authenticated;

-- Nightly: move whole Cairo days older than keep_days into the rollup, delete them, cap the raw table.
create or replace function public.portfolio_analytics_cleanup(keep_days integer default 60)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  cutoff timestamptz := ((now() at time zone 'Africa/Cairo')::date - keep_days)::timestamp at time zone 'Africa/Cairo';
  cap_id bigint;
begin
  insert into public.portfolio_analytics_daily as t (day, dim, key, n, seconds)
  select f.day, f.dim, f.key, coalesce(f.n, 0), coalesce(f.seconds, 0)
  from public.portfolio_analytics_facts('-infinity', cutoff) f
  on conflict (day, dim, key) do update set n = t.n + excluded.n, seconds = t.seconds + excluded.seconds;
  delete from public.portfolio_analytics where created_at < cutoff;
  -- hard cap against floods: keep the newest 300k raw rows
  select id into cap_id from public.portfolio_analytics order by id desc offset 300000 limit 1;
  if cap_id is not null then delete from public.portfolio_analytics where id <= cap_id; end if;
end $$;
revoke all on function public.portfolio_analytics_cleanup(integer) from public, anon, authenticated;

-- The dashboard read. days = 1 / 7 / 30 / 0 (0 = all time, raw + rollup).
create or replace function public.portfolio_analytics_summary(days integer default 30)
returns jsonb
language plpgsql stable security invoker set search_path = ''
as $$
declare
  tz constant text := 'Africa/Cairo';
  today date := (now() at time zone tz)::date;
  since timestamptz;
  since_day date;
  out jsonb;
begin
  if not (select public.is_portfolio_admin()) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  since_day := case when days > 0 then today - (days - 1) else '-infinity'::date end;
  since := case when days > 0 then since_day::timestamp at time zone tz else '-infinity'::timestamptz end;

  with facts as (
    select * from public.portfolio_analytics_facts(since, 'infinity')
    union all
    select day, dim, key, n, seconds from public.portfolio_analytics_daily where day >= since_day
  ),
  agg as (
    select dim, key, sum(n)::bigint as n, sum(coalesce(seconds, 0))::bigint as s from facts group by dim, key
  ),
  raw as (select * from public.portfolio_analytics where created_at >= since)
  select jsonb_build_object(
    'range_days', days,
    'kpis', jsonb_build_object(
      'visits_today', (select count(*) from public.portfolio_analytics where event = 'visit' and created_at >= today::timestamp at time zone tz),
      'visits_7', (select count(*) from public.portfolio_analytics where event = 'visit' and created_at >= (today - 6)::timestamp at time zone tz)
                  + coalesce((select sum(n) from public.portfolio_analytics_daily where dim = 'visits' and day >= today - 6), 0),
      'visits_30', (select count(*) from public.portfolio_analytics where event = 'visit' and created_at >= (today - 29)::timestamp at time zone tz)
                  + coalesce((select sum(n) from public.portfolio_analytics_daily where dim = 'visits' and day >= today - 29), 0),
      'visits_all', (select count(*) from public.portfolio_analytics where event = 'visit')
                  + coalesce((select sum(n) from public.portfolio_analytics_daily where dim = 'visits'), 0),
      'visits', coalesce((select n from agg where dim = 'visits'), 0),
      'visitors', (select count(distinct visitor_id) from raw where event = 'visit')
                  + coalesce((select sum(n) from public.portfolio_analytics_daily where dim = 'visitors' and day >= since_day), 0),
      'seconds', coalesce((select s from agg where dim = 'time'), 0)
    ),
    'companies', coalesce((select jsonb_agg(jsonb_build_object('key', key, 'n', n, 's', s) order by n desc, s desc)
                  from (select * from agg where dim = 'company' order by n desc, s desc limit 15) x), '[]'),
    'projects', coalesce((select jsonb_agg(jsonb_build_object('key', key, 'n', n, 's', s) order by n desc, s desc)
                  from (select * from agg where dim = 'project' order by n desc, s desc limit 15) x), '[]'),
    'categories', coalesce((select jsonb_agg(jsonb_build_object('key', key, 'n', n, 's', s) order by n desc) from agg where dim = 'category'), '[]'),
    'pages', coalesce((select jsonb_agg(jsonb_build_object('key', key, 'n', n, 's', s) order by n desc) from agg where dim = 'page'), '[]'),
    'sources', coalesce((select jsonb_agg(jsonb_build_object('key', key, 'n', n) order by n desc) from agg where dim = 'source'), '[]'),
    'devices', coalesce((select jsonb_agg(jsonb_build_object('key', key, 'n', n) order by n desc) from agg where dim = 'device'), '[]'),
    'langs', coalesce((select jsonb_agg(jsonb_build_object('key', key, 'n', n, 's', s) order by n desc) from agg where dim = 'lang'), '[]'),
    'daily', coalesce((select jsonb_agg(jsonb_build_object('day', day, 'n', n) order by day)
                  from (select day, sum(n) as n from facts where dim = 'visits' and day >= greatest(since_day, today - 89) group by day) d), '[]'),
    'recent', coalesce((select jsonb_agg(jsonb_build_object('at', r.created_at, 'page', r.page, 'company', r.company, 'project', r.project,
                  'device', r.device, 'lang', r.lang,
                  'source', (select v.source from public.portfolio_analytics v where v.session_id = r.session_id and v.event = 'visit' limit 1))
                  order by r.created_at desc)
                  from (select * from public.portfolio_analytics where event = 'view' order by created_at desc limit 25) r), '[]'),
    'raw_rows', (select count(*) from public.portfolio_analytics),
    'kept_days', 60
  ) into out;
  return out;
end $$;
revoke all on function public.portfolio_analytics_summary(integer) from public, anon;
grant execute on function public.portfolio_analytics_summary(integer) to authenticated;

-- Daily cleanup with pg_cron.
create extension if not exists pg_cron;
select cron.unschedule(jobid) from cron.job where jobname = 'portfolio-analytics-cleanup';
select cron.schedule('portfolio-analytics-cleanup', '15 1 * * *', $$select public.portfolio_analytics_cleanup(60)$$);
