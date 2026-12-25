create table if not exists public.journal_states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  persona jsonb,
  persona_insight jsonb,
  profile jsonb,
  entries jsonb not null default '[]'::jsonb,
  recent_questions jsonb not null default '[]'::jsonb,
  challenge jsonb,
  updated_at timestamptz not null default now()
);

alter table public.journal_states enable row level security;

drop policy if exists "journal_states_owner_all" on public.journal_states;
create policy "journal_states_owner_all" on public.journal_states
for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop trigger if exists journal_states_set_updated_at on public.journal_states;
create trigger journal_states_set_updated_at
before update on public.journal_states
for each row execute function public.set_updated_at();
