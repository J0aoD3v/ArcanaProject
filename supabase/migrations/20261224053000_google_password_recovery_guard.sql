create or replace function public.is_google_only_account(p_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users as account
    where lower(account.email) = lower(trim(p_email))
      and coalesce(account.encrypted_password, '') = ''
      and exists (
        select 1
        from auth.identities as identity
        where identity.user_id = account.id
          and identity.provider = 'google'
      )
  );
$$;

revoke all on function public.is_google_only_account(text)
  from public, anon, authenticated;
grant execute on function public.is_google_only_account(text)
  to service_role;
