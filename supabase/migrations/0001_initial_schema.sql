-- AutoPulse · Supabase schema
-- Run this once in your Supabase SQL editor, or in order as migrations.
-- Everything is multi-tenant from day one: every row is scoped to an organization.

-- ============================================================
-- 1. Organizations
-- ============================================================
create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 2. Users / membership (join table)
-- ============================================================
create table if not exists org_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  org_id uuid not null references organizations(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin', 'viewer')),
  created_at timestamptz not null default now(),
  unique (user_id, org_id)
);

-- ============================================================
-- 3. Devices (embedded cameras / sensors)
-- ============================================================
create table if not exists devices (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  device_id text not null,
  label text,
  status text not null default 'offline' check (status in ('online', 'offline')),
  last_synced_at timestamptz,
  last_heartbeat_at timestamptz,
  created_at timestamptz not null default now(),
  unique (org_id, device_id)
);

-- ============================================================
-- 4. Vehicle records (the core table)
-- ============================================================
create table if not exists vehicle_records (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  device_id text not null,
  brand text not null,
  model text,
  plate_number text not null,
  plate_prefix text generated always as (upper(left(plate_number, 5))) stored,
  city text,
  color text,
  image_url text,
  captured_at timestamptz not null,
  synced_at timestamptz default now()
);

create index if not exists idx_plate_prefix on vehicle_records (plate_prefix);
create index if not exists idx_brand on vehicle_records (brand);
create index if not exists idx_color on vehicle_records (color);
create index if not exists idx_city on vehicle_records (city);
create index if not exists idx_captured_at on vehicle_records (captured_at desc);
create index if not exists idx_org on vehicle_records (org_id);
create index if not exists idx_records_org_captured on vehicle_records (org_id, captured_at desc);
create unique index if not exists uniq_records_plate on vehicle_records (org_id, plate_number);

-- ============================================================
-- 5. Sync state (Google Sheet ingestion pointer)
-- ============================================================
create table if not exists sync_state (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  source text not null default 'google_sheet',
  last_row_index integer not null default 0,
  last_synced_at timestamptz not null default now(),
  unique (org_id, source)
);

-- ============================================================
-- 6. Row Level Security
-- ============================================================
alter table organizations enable row level security;
alter table org_members enable row level security;
alter table devices enable row level security;
alter table vehicle_records enable row level security;
alter table sync_state enable row level security;

-- Helper: is the requesting user a member of the org?
create or replace function public.is_org_member(target_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from org_members m
    where m.org_id = target_org
      and m.user_id = auth.uid()
  );
$$;

-- Organizations: members may read their own org
drop policy if exists "members read org" on organizations;
create policy "members read org" on organizations
  for select using (public.is_org_member(id));

-- Org members: read own membership
drop policy if exists "members read own" on org_members;
create policy "members read own" on org_members
  for select using (user_id = auth.uid());

-- Devices: org members can read / insert / update
drop policy if exists "members read devices" on devices;
create policy "members read devices" on devices
  for select using (public.is_org_member(org_id));

drop policy if exists "members insert devices" on devices;
create policy "members insert devices" on devices
  for insert with check (public.is_org_member(org_id));

drop policy if exists "members update devices" on devices;
create policy "members update devices" on devices
  for update using (public.is_org_member(org_id));

-- Vehicle records: org members can read / insert / update
drop policy if exists "members read records" on vehicle_records;
create policy "members read records" on vehicle_records
  for select using (public.is_org_member(org_id));

drop policy if exists "members insert records" on vehicle_records;
create policy "members insert records" on vehicle_records
  for insert with check (public.is_org_member(org_id));

drop policy if exists "members update records" on vehicle_records;
create policy "members update records" on vehicle_records
  for update using (public.is_org_member(org_id));

-- Sync state: org members only
drop policy if exists "members read sync_state" on sync_state;
create policy "members read sync_state" on sync_state
  for select using (public.is_org_member(org_id));

drop policy if exists "members update sync_state" on sync_state;
create policy "members update sync_state" on sync_state
  for update using (public.is_org_member(org_id));

-- ============================================================
-- 7. Realtime (so the app updates live)
-- ============================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'vehicle_records'
  ) then
    alter publication supabase_realtime add table vehicle_records;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'devices'
  ) then
    alter publication supabase_realtime add table devices;
  end if;
end $$;

-- ============================================================
-- 8. Signup helper: creates an org + membership for a new user
--    Called by the app right after auth.signUp().
-- ============================================================
create or replace function public.create_org_for_user(org_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  existing uuid;
  new_org uuid;
begin
  -- Idempotent: return the user's existing org if they already have one.
  select org_id into existing from org_members where user_id = auth.uid() limit 1;
  if existing is not null then
    return existing;
  end if;

  insert into organizations (name)
  values (case when nullif(trim(org_name), '') is null then 'My Organization' else trim(org_name) end)
  returning id into new_org;

  insert into org_members (user_id, org_id, role)
  values (auth.uid(), new_org, 'admin');

  return new_org;
end;
$$;

grant execute on function public.create_org_for_user(text) to authenticated;