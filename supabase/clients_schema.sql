-- Run this in the Supabase SQL Editor to create public.homira_clients and automatically
-- populate it whenever a new user registers in Supabase Auth (even before email confirmation).
create table if not exists public.homira_clients (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  phone text not null default '',
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.homira_clients enable row level security;

drop policy if exists "Clients can read own profile" on public.homira_clients;
create policy "Clients can read own profile"
  on public.homira_clients for select
  using (auth.uid() = id);

drop policy if exists "Clients can insert own profile" on public.homira_clients;
create policy "Clients can insert own profile"
  on public.homira_clients for insert
  with check (auth.uid() = id);

drop policy if exists "Clients can update own profile" on public.homira_clients;
create policy "Clients can update own profile"
  on public.homira_clients for update
  using (auth.uid() = id);

-- Automatically copy new auth.users signups into public.homira_clients
create or replace function public.handle_new_client()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.homira_clients (id, name, phone, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    new.email
  )
  on conflict (id) do update
    set name = excluded.name,
        phone = excluded.phone,
        email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_client();
