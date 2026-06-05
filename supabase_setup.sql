-- =====================================================
-- PortfolioAI — Supabase Setup
-- Yeh poora file Supabase SQL Editor mein paste karo
-- aur Run karo
-- =====================================================


-- ─────────────────────────────────────────────────
-- 1. PROFILES TABLE
-- auth.users se extend karta hai — har user ka profile
-- ─────────────────────────────────────────────────
create table public.profiles (
  id          uuid references auth.users(id) on delete cascade primary key,
  username    text unique,
  full_name   text,
  avatar_url  text,
  bio         text,
  plan        text default 'free' check (plan in ('free', 'pro', 'plus')),
  created_at  timestamp with time zone default now(),
  updated_at  timestamp with time zone default now()
);

-- ─────────────────────────────────────────────────
-- 2. PORTFOLIOS TABLE
-- Har user ka ek portfolio
-- ─────────────────────────────────────────────────
create table public.portfolios (
  id               uuid default gen_random_uuid() primary key,
  user_id          uuid references auth.users(id) on delete cascade unique,
  template         text default 'minimalist',
  is_published     boolean default false,
  raw_cv_data      jsonb,
  ai_content       jsonb,
  integrations_data jsonb,
  custom_domain    text,
  created_at       timestamp with time zone default now(),
  updated_at       timestamp with time zone default now()
);

-- ─────────────────────────────────────────────────
-- 3. PORTFOLIO VIEWS TABLE (Analytics)
-- ─────────────────────────────────────────────────
create table public.portfolio_views (
  id           uuid default gen_random_uuid() primary key,
  portfolio_id uuid references public.portfolios(id) on delete cascade,
  viewer_ip    text,
  country      text,
  source       text,    -- direct, linkedin, github, search
  viewed_at    timestamp with time zone default now()
);


-- ─────────────────────────────────────────────────
-- 4. AUTO-CREATE PROFILE + PORTFOLIO ON SIGNUP
-- Jab bhi naya user sign up kare, automatically
-- profile aur portfolio entry ban jaye
-- ─────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger as $$
declare
  _base_username text;
  _username      text;
  _counter       int := 0;
begin
  -- Email se username banao (@ se pehle wala hissa)
  _base_username := lower(regexp_replace(split_part(new.email, '@', 1), '[^a-z0-9]', '', 'g'));
  _username      := _base_username;

  -- Agar username already exists to number add karo
  while exists (select 1 from public.profiles where username = _username) loop
    _counter  := _counter + 1;
    _username := _base_username || _counter::text;
  end loop;

  -- Profile banao
  insert into public.profiles (id, full_name, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    _username
  );

  -- Empty portfolio banao
  insert into public.portfolios (user_id)
  values (new.id);

  return new;
end;
$$ language plpgsql security definer;

-- Trigger laga do
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ─────────────────────────────────────────────────
-- 5. UPDATED_AT AUTO-UPDATE
-- ─────────────────────────────────────────────────
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.update_updated_at();

create trigger portfolios_updated_at
  before update on public.portfolios
  for each row execute procedure public.update_updated_at();


-- ─────────────────────────────────────────────────
-- 6. ROW LEVEL SECURITY (RLS)
-- Zaroori hai — warna koi bhi kisi ka data dekh sakta
-- ─────────────────────────────────────────────────
alter table public.profiles       enable row level security;
alter table public.portfolios     enable row level security;
alter table public.portfolio_views enable row level security;

-- PROFILES policies
create policy "profile: apna dekho" on public.profiles
  for select using (auth.uid() = id);

create policy "profile: apna update karo" on public.profiles
  for update using (auth.uid() = id);

-- PORTFOLIOS policies
create policy "portfolio: apna dekho" on public.portfolios
  for select using (auth.uid() = user_id);

create policy "portfolio: apna update karo" on public.portfolios
  for update using (auth.uid() = user_id);

create policy "portfolio: published sabko dikhe" on public.portfolios
  for select using (is_published = true);

-- PORTFOLIO VIEWS policies
create policy "views: koi bhi insert kar sakta" on public.portfolio_views
  for insert with check (true);

create policy "views: sirf portfolio owner dekhe" on public.portfolio_views
  for select using (
    exists (
      select 1 from public.portfolios
      where id = portfolio_views.portfolio_id
        and user_id = auth.uid()
    )
  );


-- ─────────────────────────────────────────────────
-- 7. MOCK ANALYTICS DATA (Optional - test ke liye)
-- Pehle real user sign up karo, phir yeh run karo
-- ─────────────────────────────────────────────────
-- insert into public.portfolio_views (portfolio_id, country, source)
-- select p.id, 'Pakistan', 'Direct Link'
-- from public.portfolios p limit 1;

-- =====================================================
-- DONE! Supabase dashboard > Authentication > Email
-- mein "Confirm email" ON rakhna OTP ke liye.
-- =====================================================
