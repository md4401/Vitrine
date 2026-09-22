-- Human-in-the-loop prospecting: reviewed lead intake and a manual outreach queue.
-- No delivery credentials or automatic message sending are stored here.

do $$ begin
  create type public.outreach_status as enum (
    'needs_review', 'approved', 'contacted', 'replied', 'interested', 'declined', 'do_not_contact'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.outreach_channel as enum (
    'not_selected', 'whatsapp', 'email', 'instagram', 'phone', 'other'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.contact_permission as enum ('unknown', 'granted', 'denied', 'not_applicable');
exception when duplicate_object then null;
end $$;

create table if not exists public.outreach_queue (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  project_id uuid references public.site_projects(id) on delete set null,
  status public.outreach_status not null default 'needs_review',
  channel public.outreach_channel not null default 'not_selected',
  contact_permission public.contact_permission not null default 'unknown',
  recipient text,
  message text not null,
  notes text,
  sent_at timestamptz,
  replied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint outreach_message_length_check check (char_length(message) between 10 and 4000),
  constraint outreach_recipient_length_check check (recipient is null or char_length(recipient) <= 320),
  constraint outreach_whatsapp_permission_check check (
    not (channel = 'whatsapp' and status in ('contacted', 'replied', 'interested') and contact_permission <> 'granted')
  )
);

create index if not exists outreach_queue_status_updated_idx
  on public.outreach_queue (status, updated_at desc);
create index if not exists outreach_queue_business_idx
  on public.outreach_queue (business_id, created_at desc);
create index if not exists outreach_queue_project_idx
  on public.outreach_queue (project_id)
  where project_id is not null;
create unique index if not exists outreach_queue_open_business_uidx
  on public.outreach_queue (business_id)
  where status in ('needs_review', 'approved', 'contacted', 'replied', 'interested');

alter table public.outreach_queue enable row level security;

drop trigger if exists set_outreach_queue_updated_at on public.outreach_queue;
create trigger set_outreach_queue_updated_at before update on public.outreach_queue
for each row execute function public.set_updated_at();

-- Like the other administrative tables, access is server-side through the service role.
-- Add ownership and authenticated policies before exposing the admin UI publicly.
