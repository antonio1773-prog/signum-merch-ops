-- Replace the owner email below with the verified existing Supabase Auth user
-- before running. This script fails closed if the account is not confirmed.
begin;
create table if not exists public.app_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.app_state enable row level security;
drop policy if exists "public read app state" on public.app_state;
drop policy if exists "public insert app state" on public.app_state;
drop policy if exists "public update app state" on public.app_state;
revoke all on public.app_state from public, anon;
revoke all on public.app_state from authenticated;
grant select, update on public.app_state to authenticated;
do $owner$
declare
  owner_id uuid;
begin
  select id into strict owner_id from auth.users
  where lower(email) = 'replace-with-confirmed-owner@example.invalid'
    and email_confirmed_at is not null;
  execute 'drop policy if exists signum_owner_read on public.app_state';
  execute 'drop policy if exists signum_owner_update on public.app_state';
  execute format(
    'create policy signum_owner_read on public.app_state for select to authenticated using ((select auth.uid()) = %L::uuid and id = %L)',
    owner_id, 'signum-merch-ops');
  execute format(
    'create policy signum_owner_update on public.app_state for update to authenticated using ((select auth.uid()) = %L::uuid and id = %L) with check ((select auth.uid()) = %L::uuid and id = %L)',
    owner_id, 'signum-merch-ops', owner_id, 'signum-merch-ops');
end;
$owner$;
commit;
