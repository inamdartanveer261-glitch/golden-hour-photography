-- Golden Hour database foundation
-- Run in Supabase SQL Editor. RLS keeps studio records private to their owner.

create extension if not exists pgcrypto;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  client_name text,
  event_date date,
  description text,
  slug text not null unique,
  gallery_password_hash text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid not null references public.albums(id) on delete cascade,
  object_key text not null unique,
  preview_key text,
  file_name text not null,
  mime_type text not null,
  file_size bigint not null check (file_size > 0),
  width integer,
  height integer,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists events_owner_created_idx on public.events(owner_id, created_at desc);
create index if not exists albums_event_idx on public.albums(event_id);
create index if not exists photos_album_idx on public.photos(album_id, sort_order);

alter table public.events enable row level security;
alter table public.albums enable row level security;
alter table public.photos enable row level security;

drop policy if exists "Owners manage their events" on public.events;
create policy "Owners manage their events" on public.events
  for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

drop policy if exists "Owners manage albums in their events" on public.albums;
create policy "Owners manage albums in their events" on public.albums
  for all to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.events e where e.id = event_id and e.owner_id = (select auth.uid())));

drop policy if exists "Owners manage photos in their events" on public.photos;
create policy "Owners manage photos in their events" on public.photos
  for all to authenticated
  using (exists (
    select 1 from public.albums a join public.events e on e.id = a.event_id
    where a.id = album_id and e.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.albums a join public.events e on e.id = a.event_id
    where a.id = album_id and e.owner_id = (select auth.uid())
  ));

-- Important: public/guest gallery access must go through server-side routes that
-- verify publication and any gallery password before issuing short-lived signed URLs.
-- Do not add anon SELECT policies for original photo objects or metadata.
