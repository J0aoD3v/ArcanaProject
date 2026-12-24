alter table public.profiles
  add column if not exists use_default_avatar boolean not null default false;
