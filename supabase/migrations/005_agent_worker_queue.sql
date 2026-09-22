-- Reliable worker primitives for agent_runs. These functions are service-role only.

alter table public.agent_runs
  add column if not exists max_attempts integer not null default 3,
  add column if not exists last_heartbeat_at timestamptz;

alter table public.agent_runs
  add constraint agent_runs_max_attempts_check check (max_attempts between 1 and 20);

create index if not exists agent_runs_stale_running_idx
  on public.agent_runs (last_heartbeat_at, locked_at)
  where status = 'running';

create or replace function public.claim_agent_run(
  p_worker text,
  p_agent_types public.agent_kind[] default null
)
returns setof public.agent_runs
language plpgsql
security definer
set search_path = ''
as $$
declare
  claimed_id uuid;
begin
  select id into claimed_id
  from public.agent_runs
  where status = 'queued'
    and available_at <= now()
    and attempt < max_attempts
    and (p_agent_types is null or agent_type = any(p_agent_types))
  order by available_at, created_at
  for update skip locked
  limit 1;

  if claimed_id is null then return; end if;

  return query
  update public.agent_runs
  set status = 'running',
      attempt = attempt + 1,
      locked_at = now(),
      locked_by = p_worker,
      last_heartbeat_at = now(),
      started_at = coalesce(started_at, now()),
      error = null
  where id = claimed_id
  returning *;
end;
$$;

create or replace function public.requeue_stale_agent_runs(p_stale_after interval default interval '10 minutes')
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  affected integer;
begin
  update public.agent_runs
  set status = case when attempt >= max_attempts then 'failed'::public.agent_run_status else 'queued'::public.agent_run_status end,
      available_at = case when attempt >= max_attempts then available_at else now() + interval '1 minute' * greatest(attempt, 1) end,
      locked_at = null,
      locked_by = null,
      last_heartbeat_at = null,
      finished_at = case when attempt >= max_attempts then now() else null end,
      error = case when attempt >= max_attempts then 'Número máximo de tentativas atingido após perda de heartbeat.' else error end
  where status = 'running'
    and coalesce(last_heartbeat_at, locked_at, started_at) < now() - p_stale_after;
  get diagnostics affected = row_count;
  return affected;
end;
$$;

revoke all on function public.claim_agent_run(text, public.agent_kind[]) from public, anon, authenticated;
revoke all on function public.requeue_stale_agent_runs(interval) from public, anon, authenticated;
grant execute on function public.claim_agent_run(text, public.agent_kind[]) to service_role;
grant execute on function public.requeue_stale_agent_runs(interval) to service_role;

