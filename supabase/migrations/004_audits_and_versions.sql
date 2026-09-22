-- Operational history: website audits, entity audit trail and project snapshots.

create table if not exists public.website_audits (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  requested_url text not null,
  final_url text not null,
  status public.website_status not null,
  http_status integer,
  score smallint not null default 0,
  checks jsonb not null default '[]'::jsonb,
  extracted jsonb not null default '{}'::jsonb,
  error text,
  audited_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint website_audits_http_status_check check (http_status is null or http_status between 0 and 599),
  constraint website_audits_score_check check (score between 0 and 100),
  constraint website_audits_checks_array_check check (jsonb_typeof(checks) = 'array'),
  constraint website_audits_extracted_object_check check (jsonb_typeof(extracted) = 'object')
);

create index if not exists website_audits_business_created_idx
  on public.website_audits (business_id, created_at desc);
create index if not exists website_audits_status_score_idx
  on public.website_audits (status, score);

alter table public.website_audits enable row level security;

alter table public.site_projects
  add column if not exists version integer not null default 1;

alter table public.site_projects
  add constraint site_projects_version_check check (version >= 1);

create table if not exists public.project_versions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.site_projects(id) on delete cascade,
  version integer not null,
  name text not null,
  status public.project_status not null,
  template_id text not null,
  style text not null,
  primary_color text not null,
  content jsonb not null,
  content_metadata jsonb not null,
  published_url text,
  created_at timestamptz not null default now(),
  unique (project_id, version),
  constraint project_versions_version_check check (version >= 1),
  constraint project_versions_content_object_check check (jsonb_typeof(content) = 'object'),
  constraint project_versions_metadata_object_check check (jsonb_typeof(content_metadata) = 'object')
);

create index if not exists project_versions_project_idx
  on public.project_versions (project_id, version desc);

alter table public.project_versions enable row level security;

create or replace function public.version_site_project()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if row(new.name, new.status, new.template_id, new.style, new.primary_color, new.content, new.content_metadata, new.published_url)
     is distinct from
     row(old.name, old.status, old.template_id, old.style, old.primary_color, old.content, old.content_metadata, old.published_url) then
    insert into public.project_versions (
      project_id, version, name, status, template_id, style, primary_color, content, content_metadata, published_url
    ) values (
      old.id, old.version, old.name, old.status, old.template_id, old.style,
      old.primary_color, old.content, old.content_metadata, old.published_url
    ) on conflict (project_id, version) do nothing;
    new.version = old.version + 1;
  end if;
  return new;
end;
$$;

drop trigger if exists version_site_project on public.site_projects;
create trigger version_site_project before update on public.site_projects
for each row execute function public.version_site_project();

create table if not exists public.audit_events (
  id bigint generated always as identity primary key,
  entity_type text not null,
  entity_id uuid not null,
  action text not null check (action in ('insert', 'update', 'delete')),
  actor_id uuid,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_events_entity_idx
  on public.audit_events (entity_type, entity_id, created_at desc);
create index if not exists audit_events_created_idx
  on public.audit_events (created_at desc);

alter table public.audit_events enable row level security;

create or replace function public.capture_audit_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  record_id uuid;
begin
  record_id = case when tg_op = 'DELETE' then old.id else new.id end;
  insert into public.audit_events (entity_type, entity_id, action, actor_id, before_data, after_data)
  values (
    tg_table_name,
    record_id,
    lower(tg_op),
    auth.uid(),
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) else null end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) else null end
  );
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

drop trigger if exists audit_businesses on public.businesses;
create trigger audit_businesses after insert or update or delete on public.businesses
for each row execute function public.capture_audit_event();

drop trigger if exists audit_site_projects on public.site_projects;
create trigger audit_site_projects after insert or update or delete on public.site_projects
for each row execute function public.capture_audit_event();

drop trigger if exists audit_outreach_queue on public.outreach_queue;
create trigger audit_outreach_queue after insert or update or delete on public.outreach_queue
for each row execute function public.capture_audit_event();

-- These tables remain server-only until authenticated ownership policies are applied.

