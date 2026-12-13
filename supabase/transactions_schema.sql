-- Run this in the Supabase SQL Editor to store viewing bookings,
-- reservation/purchase transactions, and property statuses in Supabase.

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  receipt_no text not null unique,
  client_id uuid not null references auth.users (id) on delete cascade,
  property_id text not null,
  agent_id text not null,
  plan_id text not null,
  pay_option text not null check (pay_option in ('full', 'term')),
  term integer not null,
  method text not null,
  monthly_method text,
  amount_paid numeric not null,
  remaining numeric not null,
  status text not null check (status in ('Available', 'Reserved', 'Sold')),
  client_name text not null,
  client_email text not null,
  client_phone text not null default '',
  viewing text not null,
  viewing_ref text,
  issued_at timestamptz not null default now()
);

alter table public.transactions enable row level security;

create policy "Clients can read own transactions"
  on public.transactions for select
  using (auth.uid() = client_id);

create policy "Clients can insert own transactions"
  on public.transactions for insert
  with check (auth.uid() = client_id);

create table if not exists public.homira_bookings (
  id uuid primary key default gen_random_uuid(),
  viewing_ref text not null unique,
  client_id uuid not null references auth.users (id) on delete cascade,
  property_id text not null,
  agent_id text not null,
  viewing_date text not null,
  viewing_time text not null,
  created_at timestamptz not null default now(),
  unique (agent_id, viewing_date, viewing_time)
);

alter table public.homira_bookings enable row level security;

create policy "Anyone can view taken booking slots"
  on public.homira_bookings for select
  using (true);

create policy "Authenticated clients can create bookings"
  on public.homira_bookings for insert
  with check (auth.uid() = client_id);

create table if not exists public.property_statuses (
  property_id text primary key,
  status text not null check (status in ('Available', 'Reserved', 'Sold')),
  updated_at timestamptz not null default now()
);

alter table public.property_statuses enable row level security;

create policy "Anyone can read property statuses"
  on public.property_statuses for select
  using (true);

create policy "Authenticated clients can update property statuses"
  on public.property_statuses for insert
  with check (auth.uid() is not null);

create policy "Authenticated clients can upsert property statuses"
  on public.property_statuses for update
  using (auth.uid() is not null);
