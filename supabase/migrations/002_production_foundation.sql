-- Production foundation: richer business records, immutable preview snapshots,
-- provenance metadata and agent orchestration contracts.

do $$ begin
  create type public.website_status as enum ('unknown', 'none', 'unavailable', 'outdated', 'active');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.lead_status as enum ('new', 'researched', 'qualified', 'contacted', 'won', 'lost', 'archived');
exception when duplicate_object then null;
end $$;

alter type public.agent_run_status add value if not exists 'cancelled';

alter table public.businesses
  add column if not exists google_place_id text,
  add column if not exists categories text[] not null default '{}',
  add column if not exists state text,
  add column if not exists country text not null default 'Brasil',
  add column if not exists latitude numeric(9,6),
  add column if not exists longitude numeric(9,6),
  add column if not exists phone text,
  add column if not exists email text,
  add column if not exists instagram text,
  add column if not exists facebook text,
  add column if not exists website text,
  add column if not exists google_maps_url text,
  add column if not exists google_rating numeric(2,1),
  add column if not exists google_review_count integer,
  add column if not exists logo text,
  add column if not exists hero_image text,
  add column if not exists photos jsonb not null default '[]'::jsonb,
  add column if not exists services jsonb not null default '[]'::jsonb,
  add column if not exists opening_hours jsonb not null default '[]'::jsonb,
  add column if not exists short_description text,
  add column if not exists website_status public.website_status not null default 'unknown',
  add column if not exists lead_score smallint not null default 0,
  add column if not exists lead_status public.lead_status not null default 'new',
  add column if not exists last_researched_at timestamptz,
  add column if not exists field_metadata jsonb not null default '{}'::jsonb;

alter table public.businesses
  add constraint businesses_latitude_check check (latitude is null or latitude between -90 and 90),
  add constraint businesses_longitude_check check (longitude is null or longitude between -180 and 180),
  add constraint businesses_rating_check check (google_rating is null or google_rating between 0 and 5),
  add constraint businesses_review_count_check check (google_review_count is null or google_review_count >= 0),
  add constraint businesses_lead_score_check check (lead_score between 0 and 100),
  add constraint businesses_photos_array_check check (jsonb_typeof(photos) = 'array'),
  add constraint businesses_services_array_check check (jsonb_typeof(services) = 'array'),
  add constraint businesses_hours_array_check check (jsonb_typeof(opening_hours) = 'array'),
  add constraint businesses_metadata_object_check check (jsonb_typeof(field_metadata) = 'object');

create unique index if not exists businesses_google_place_id_uidx
  on public.businesses (google_place_id)
  where google_place_id is not null and google_place_id <> '';
create index if not exists businesses_lead_pipeline_idx
  on public.businesses (lead_status, lead_score desc, updated_at desc);
create index if not exists businesses_updated_at_idx on public.businesses (updated_at desc);

alter table public.site_projects
  add column if not exists name text,
  add column if not exists slug text,
  add column if not exists content_metadata jsonb not null default '{}'::jsonb;

update public.site_projects
set name = coalesce(nullif(name, ''), 'Projeto sem título')
where name is null;

update public.site_projects
set slug = 'preview-' || substr(replace(id::text, '-', ''), 1, 10)
where slug is null or slug = '';

alter table public.site_projects
  alter column name set not null,
  alter column slug set not null;

alter table public.site_projects
  add constraint site_projects_slug_format_check check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  add constraint site_projects_content_object_check check (jsonb_typeof(content) = 'object'),
  add constraint site_projects_metadata_object_check check (jsonb_typeof(content_metadata) = 'object');

create unique index if not exists site_projects_slug_uidx on public.site_projects (slug);
create index if not exists site_projects_status_updated_idx on public.site_projects (status, updated_at desc);

do $$ begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'agent_runs' and column_name = 'agent'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'agent_runs' and column_name = 'agent_type'
  ) then
    alter table public.agent_runs rename column agent to agent_type;
  end if;
end $$;

alter table public.agent_runs
  add column if not exists attempt integer not null default 0,
  add column if not exists available_at timestamptz not null default now(),
  add column if not exists locked_at timestamptz,
  add column if not exists locked_by text,
  alter column output drop not null,
  alter column output drop default;

alter table public.agent_runs
  add constraint agent_runs_attempt_check check (attempt >= 0);

create index if not exists agent_runs_business_created_idx on public.agent_runs (business_id, created_at desc);
create index if not exists agent_runs_project_created_idx on public.agent_runs (project_id, created_at desc);
create index if not exists agent_runs_queue_idx on public.agent_runs (available_at, created_at)
  where status = 'queued';

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_businesses_updated_at on public.businesses;
create trigger set_businesses_updated_at before update on public.businesses
for each row execute function public.set_updated_at();

drop trigger if exists set_site_projects_updated_at on public.site_projects;
create trigger set_site_projects_updated_at before update on public.site_projects
for each row execute function public.set_updated_at();

-- No anonymous write policies are created. Internal mutation goes through server-only
-- route handlers with the service role. Public previews are read server-side by slug.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'business-media',
  'business-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public business media is readable" on storage.objects;
create policy "Public business media is readable"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'business-media');
