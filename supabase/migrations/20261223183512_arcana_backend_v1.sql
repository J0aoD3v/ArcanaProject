create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text,
  data_nascimento date,
  hora_nascimento time,
  local_nascimento text,
  latitude double precision,
  longitude double precision,
  timezone_iana text not null default 'UTC',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tipo text not null check (tipo in ('taro', 'astrologia', 'numerologia', 'oraculo')),
  pergunta text,
  resultado jsonb not null default '{}'::jsonb,
  criado_em timestamptz not null default now()
);

create table if not exists public.tarot_draws (
  id uuid primary key default gen_random_uuid(),
  reading_id uuid not null references public.readings(id) on delete cascade,
  tipo_tiragem text,
  cartas jsonb not null default '[]'::jsonb,
  criado_em timestamptz not null default now()
);

create table if not exists public.birth_charts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dados_nascimento jsonb not null,
  posicoes_calculadas jsonb not null default '{}'::jsonb,
  criado_em timestamptz not null default now()
);

create table if not exists public.daily_reflections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  data_local date not null,
  carta_do_dia jsonb not null,
  anotacao text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (user_id, data_local)
);

create index if not exists readings_user_id_criado_em_idx
  on public.readings (user_id, criado_em desc);
create index if not exists tarot_draws_reading_id_criado_em_idx
  on public.tarot_draws (reading_id, criado_em desc);
create index if not exists birth_charts_user_id_criado_em_idx
  on public.birth_charts (user_id, criado_em desc);
create index if not exists daily_reflections_user_id_data_local_idx
  on public.daily_reflections (user_id, data_local desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create or replace function public.set_daily_reflection_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

drop trigger if exists daily_reflections_set_updated_at on public.daily_reflections;
create trigger daily_reflections_set_updated_at
before update on public.daily_reflections
for each row execute function public.set_daily_reflection_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nome)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nome', new.raw_user_meta_data ->> 'name')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.readings enable row level security;
alter table public.tarot_draws enable row level security;
alter table public.birth_charts enable row level security;
alter table public.daily_reflections enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
for select using (id = auth.uid());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
for insert with check (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "readings_owner_all" on public.readings;
create policy "readings_owner_all" on public.readings
for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "birth_charts_owner_all" on public.birth_charts;
create policy "birth_charts_owner_all" on public.birth_charts
for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "daily_reflections_owner_all" on public.daily_reflections;
create policy "daily_reflections_owner_all" on public.daily_reflections
for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "tarot_draws_owner_select" on public.tarot_draws;
create policy "tarot_draws_owner_select" on public.tarot_draws
for select using (
  exists (
    select 1 from public.readings r
    where r.id = tarot_draws.reading_id and r.user_id = auth.uid()
  )
);

drop policy if exists "tarot_draws_owner_insert" on public.tarot_draws;
create policy "tarot_draws_owner_insert" on public.tarot_draws
for insert with check (
  exists (
    select 1 from public.readings r
    where r.id = tarot_draws.reading_id and r.user_id = auth.uid()
  )
);

drop policy if exists "tarot_draws_owner_update" on public.tarot_draws;
create policy "tarot_draws_owner_update" on public.tarot_draws
for update using (
  exists (
    select 1 from public.readings r
    where r.id = tarot_draws.reading_id and r.user_id = auth.uid()
  )
) with check (
  exists (
    select 1 from public.readings r
    where r.id = tarot_draws.reading_id and r.user_id = auth.uid()
  )
);

drop policy if exists "tarot_draws_owner_delete" on public.tarot_draws;
create policy "tarot_draws_owner_delete" on public.tarot_draws
for delete using (
  exists (
    select 1 from public.readings r
    where r.id = tarot_draws.reading_id and r.user_id = auth.uid()
  )
);
