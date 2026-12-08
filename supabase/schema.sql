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


-- Public website CMS and client enquiries
create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 140),
  category text not null check (category in ('Wedding','Pre-Wedding','Portrait','Fashion','Event','Commercial','Product','Lifestyle','Other')),
  location text, image_url text not null, alt_text text, sort_order integer not null default 0,
  is_published boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists portfolio_public_order_idx on public.portfolio_items(is_published, sort_order, created_at desc);
alter table public.portfolio_items enable row level security;
drop policy if exists "Public can view published portfolio" on public.portfolio_items;
create policy "Public can view published portfolio" on public.portfolio_items for select to anon, authenticated using (is_published = true);
drop policy if exists "Owners manage portfolio" on public.portfolio_items;
create policy "Owners manage portfolio" on public.portfolio_items for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
grant select on public.portfolio_items to anon, authenticated;
grant insert, update, delete on public.portfolio_items to authenticated;

create table if not exists public.studio_services (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 120), description text not null default '',
  price_label text, sort_order integer not null default 0, is_published boolean not null default false, created_at timestamptz not null default now()
);
alter table public.studio_services enable row level security;
drop policy if exists "Public can view published services" on public.studio_services;
create policy "Public can view published services" on public.studio_services for select to anon, authenticated using (is_published = true);
drop policy if exists "Owners manage services" on public.studio_services;
create policy "Owners manage services" on public.studio_services for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
grant select on public.studio_services to anon, authenticated;
grant insert, update, delete on public.studio_services to authenticated;

create table if not exists public.studio_testimonials (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  client_name text not null, quote text not null check (char_length(quote) between 10 and 1200),
  event_type text, sort_order integer not null default 0, is_published boolean not null default false, created_at timestamptz not null default now()
);
alter table public.studio_testimonials enable row level security;
drop policy if exists "Public can view published testimonials" on public.studio_testimonials;
create policy "Public can view published testimonials" on public.studio_testimonials for select to anon, authenticated using (is_published = true);
drop policy if exists "Owners manage testimonials" on public.studio_testimonials;
create policy "Owners manage testimonials" on public.studio_testimonials for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
grant select on public.studio_testimonials to anon, authenticated;
grant insert, update, delete on public.studio_testimonials to authenticated;

create table if not exists public.studio_settings (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
  setting_key text not null check (setting_key in ('studio_profile','contact','social','homepage')),
  value jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now(), unique(owner_id, setting_key)
);
alter table public.studio_settings enable row level security;
drop policy if exists "Public can view studio settings" on public.studio_settings;
create policy "Public can view studio settings" on public.studio_settings for select to anon, authenticated using (setting_key in ('studio_profile','contact','social','homepage'));
drop policy if exists "Owners manage studio settings" on public.studio_settings;
create policy "Owners manage studio settings" on public.studio_settings for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
grant select on public.studio_settings to anon, authenticated;
grant insert, update, delete on public.studio_settings to authenticated;

create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(), name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254), phone text, event_type text, event_date date,
  message text not null check (char_length(message) between 10 and 3000),
  status text not null default 'new' check (status in ('new','contacted','closed')), created_at timestamptz not null default now()
);
create index if not exists contact_inquiries_created_idx on public.contact_inquiries(created_at desc);
alter table public.contact_inquiries enable row level security;
drop policy if exists "Visitors can submit contact inquiries" on public.contact_inquiries;
create policy "Visitors can submit contact inquiries" on public.contact_inquiries for insert to anon with check (true);
drop policy if exists "Authenticated studio can read inquiries" on public.contact_inquiries;
create policy "Authenticated studio can read inquiries" on public.contact_inquiries for select to authenticated using (
  exists (select 1 from public.events e where e.owner_id = (select auth.uid()))
  or exists (select 1 from public.studio_settings s where s.owner_id = (select auth.uid()))
);
drop policy if exists "Authenticated studio can update inquiries" on public.contact_inquiries;
create policy "Authenticated studio can update inquiries" on public.contact_inquiries for update to authenticated using (
  exists (select 1 from public.events e where e.owner_id = (select auth.uid()))
  or exists (select 1 from public.studio_settings s where s.owner_id = (select auth.uid()))
) with check (status in ('new','contacted','closed'));
grant insert on public.contact_inquiries to anon;
grant select, update on public.contact_inquiries to authenticated;


-- Private media bucket access. Create the private bucket named
-- "golden-hour-media" in Supabase Storage before applying these policies.
-- Object key layout: originals/<owner-uuid>/<album-uuid>/<random>-<filename>.
drop policy if exists "Golden Hour owners upload media" on storage.objects;
create policy "Golden Hour owners upload media"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'golden-hour-media'
  and (storage.foldername(storage.objects.name))[1] = 'originals'
  and (storage.foldername(storage.objects.name))[2] = (select auth.uid())::text
  and exists (
    select 1 from public.albums a
    join public.events e on e.id = a.event_id
    where a.id::text = (storage.foldername(storage.objects.name))[3]
      and e.owner_id = (select auth.uid())
  )
);

drop policy if exists "Golden Hour owners read media" on storage.objects;
create policy "Golden Hour owners read media"
on storage.objects for select to authenticated
using (
  bucket_id = 'golden-hour-media'
  and (storage.foldername(storage.objects.name))[1] = 'originals'
  and (storage.foldername(storage.objects.name))[2] = (select auth.uid())::text
  and exists (
    select 1 from public.albums a
    join public.events e on e.id = a.event_id
    where a.id::text = (storage.foldername(storage.objects.name))[3]
      and e.owner_id = (select auth.uid())
  )
);

drop policy if exists "Golden Hour owners delete media" on storage.objects;
create policy "Golden Hour owners delete media"
on storage.objects for delete to authenticated
using (
  bucket_id = 'golden-hour-media'
  and (storage.foldername(storage.objects.name))[1] = 'originals'
  and (storage.foldername(storage.objects.name))[2] = (select auth.uid())::text
  and exists (
    select 1 from public.albums a
    join public.events e on e.id = a.event_id
    where a.id::text = (storage.foldername(storage.objects.name))[3]
      and e.owner_id = (select auth.uid())
  )
);
