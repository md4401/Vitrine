-- Database-backed rate limits for operations that consume paid external APIs.

create table if not exists public.rate_limit_counters (
  key text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint rate_limit_count_check check (request_count >= 0)
);

alter table public.rate_limit_counters enable row level security;

create or replace function public.consume_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_count integer;
begin
  if p_limit < 1 or p_window_seconds < 1 then raise exception 'Invalid rate limit configuration'; end if;

  insert into public.rate_limit_counters (key, window_started_at, request_count, updated_at)
  values (p_key, now(), 1, now())
  on conflict (key) do update
  set request_count = case
        when public.rate_limit_counters.window_started_at <= now() - make_interval(secs => p_window_seconds) then 1
        else public.rate_limit_counters.request_count + 1
      end,
      window_started_at = case
        when public.rate_limit_counters.window_started_at <= now() - make_interval(secs => p_window_seconds) then now()
        else public.rate_limit_counters.window_started_at
      end,
      updated_at = now()
  returning request_count into current_count;

  return current_count <= p_limit;
end;
$$;

revoke all on function public.consume_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, integer, integer) to service_role;

