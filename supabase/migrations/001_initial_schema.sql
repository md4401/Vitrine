create extension if not exists "pgcrypto";

create type public.project_status as enum ('draft', 'preview_ready', 'approved', 'building', 'published', 'archived');
create type public.agent_kind as enum ('lead_finder', 'researcher', 'sales', 'website_builder', 'qa', 'deploy');
create type public.agent_run_status as enum ('queued', 'running', 'completed', 'failed', 'needs_review');

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  city text not null,
  address text,
  whatsapp text,
  description text,
  source text not null default 'manual',
  source_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.site_projects (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  status public.project_status not null default 'draft',
  template_id text not null default 'atelier',
  style text not null default 'sofisticado',
  primary_color text not null default '#315BFF',
  content jsonb not null default '{}'::jsonb,
  published_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete cascade,
  project_id uuid references public.site_projects(id) on delete cascade,
  agent public.agent_kind not null,
  status public.agent_run_status not null default 'queued',
  input jsonb not null default '{}'::jsonb,
  output jsonb not null default '{}'::jsonb,
  error text,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now()
);

create index businesses_city_category_idx on public.businesses(city, category);
create index site_projects_business_idx on public.site_projects(business_id);
create index agent_runs_status_idx on public.agent_runs(status, agent);

alter table public.businesses enable row level security;
alter table public.site_projects enable row level security;
alter table public.agent_runs enable row level security;

-- Add organization/user ownership before enabling authenticated client writes.
-- Until then, persistence should run through server-side routes using the service role.
