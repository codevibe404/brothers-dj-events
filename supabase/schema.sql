-- Run this whole file in Supabase Dashboard > SQL Editor.
-- Tables
create table if not exists public.setups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'dj' check (category in ('dj','lighting','stage')),
  description text default '',
  price numeric(12,2) not null default 0,
  price_label text default 'Get a quote',
  image_url text default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.event_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  caption text default '',
  image_url text not null,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  event_type text not null,
  event_date date not null,
  location text not null,
  setup_id uuid references public.setups(id) on delete set null,
  message text default '',
  status text not null default 'pending' check (status in ('pending','confirmed','rejected')),
  created_at timestamptz not null default now()
);
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  business_name text not null default 'BROTHERS DJ AND EVENT''S',
  contact_phone text default '',
  whatsapp_number text default '',
  instagram_url text default '',
  hero_headline text default 'TURN UP THE EXPERIENCE.'
);
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

-- Public visitors can view active website content and create booking requests.
alter table public.setups enable row level security;
alter table public.event_categories enable row level security;
alter table public.gallery enable row level security;
alter table public.bookings enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "Public read active setups" on public.setups;
create policy "Public read active setups" on public.setups for select using (active = true or auth.role() = 'authenticated');
drop policy if exists "Admins manage setups" on public.setups;
create policy "Admins manage setups" on public.setups for all to authenticated using (true) with check (true);

drop policy if exists "Public read active events" on public.event_categories;
create policy "Public read active events" on public.event_categories for select using (active = true or auth.role() = 'authenticated');
drop policy if exists "Admins manage events" on public.event_categories;
create policy "Admins manage events" on public.event_categories for all to authenticated using (true) with check (true);

drop policy if exists "Public read active gallery" on public.gallery;
create policy "Public read active gallery" on public.gallery for select using (active = true or auth.role() = 'authenticated');
drop policy if exists "Admins manage gallery" on public.gallery;
create policy "Admins manage gallery" on public.gallery for all to authenticated using (true) with check (true);

drop policy if exists "Public can submit booking" on public.bookings;
create policy "Public can submit booking" on public.bookings for insert to anon, authenticated with check (status = 'pending');
drop policy if exists "Admins read bookings" on public.bookings;
create policy "Admins read bookings" on public.bookings for select to authenticated using (true);
drop policy if exists "Admins update bookings" on public.bookings;
create policy "Admins update bookings" on public.bookings for update to authenticated using (true) with check (true);

drop policy if exists "Public read settings" on public.site_settings;
create policy "Public read settings" on public.site_settings for select using (true);
drop policy if exists "Admins update settings" on public.site_settings;
create policy "Admins update settings" on public.site_settings for update to authenticated using (true) with check (true);
drop policy if exists "Admins insert settings" on public.site_settings;
create policy "Admins insert settings" on public.site_settings for insert to authenticated with check (true);

-- Public image bucket. Only authenticated admins can upload/update/delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dj-uploads','dj-uploads',true,10485760,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
drop policy if exists "Public can view DJ uploads" on storage.objects;
create policy "Public can view DJ uploads" on storage.objects for select using (bucket_id = 'dj-uploads');
drop policy if exists "Admins upload DJ images" on storage.objects;
create policy "Admins upload DJ images" on storage.objects for insert to authenticated with check (bucket_id = 'dj-uploads');
drop policy if exists "Admins update DJ images" on storage.objects;
create policy "Admins update DJ images" on storage.objects for update to authenticated using (bucket_id = 'dj-uploads') with check (bucket_id = 'dj-uploads');
drop policy if exists "Admins delete DJ images" on storage.objects;
create policy "Admins delete DJ images" on storage.objects for delete to authenticated using (bucket_id = 'dj-uploads');

-- Starter content. You can edit/delete these from the admin portal.
insert into public.setups (name,category,description,price,image_url,sort_order) values
('Essential DJ Setup','dj','A clean, powerful setup for intimate celebrations and house parties.',0,'https://images.unsplash.com/photo-1571266028243-d220c9c3b4c8?auto=format&fit=crop&w=1000&q=85',1),
('Wedding Signature Setup','stage','A premium DJ experience with a statement stage and immersive sound.',0,'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1000&q=85',2),
('Lighting Experience','lighting','Dynamic lighting that transforms the room and elevates the dance floor.',0,'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1000&q=85',3)
on conflict do nothing;
insert into public.event_categories (name,sort_order) values
('Wedding',1),('Reception',2),('Birthday Party',3),('Kitty Party',4),('Engagement',5),('Anniversary',6),('Corporate Event',7),('College / School Event',8),('Private Party',9),('Other Function',10)
on conflict do nothing;
