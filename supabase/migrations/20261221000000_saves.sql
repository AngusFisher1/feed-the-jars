-- Feed the Jars: optional accounts that sync progress between devices.
--
-- One row per player holding their progress as JSON: badges, paycheck check-ins, payday date
-- and whether they've seen the tour. Pay amounts and jar contents never leave the device, and
-- check-ins hold a savings-to-bills ratio rather than dollars.
--
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.

create table if not exists public.saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  -- Progress is small. The cap stops the table being used as free file storage.
  constraint saves_data_is_object check (jsonb_typeof(data) = 'object'),
  constraint saves_data_size check (octet_length(data::text) <= 65536)
);

-- Row level security is what keeps players apart: the app's publishable key is public, so
-- these policies are the only thing stopping one player from reading another's row.
alter table public.saves enable row level security;

drop policy if exists "Players read their own save" on public.saves;
create policy "Players read their own save" on public.saves
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Players create their own save" on public.saves;
create policy "Players create their own save" on public.saves
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Players update their own save" on public.saves;
create policy "Players update their own save" on public.saves
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Players delete their own save" on public.saves;
create policy "Players delete their own save" on public.saves
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Signed-out visitors get nothing at all.
revoke all on public.saves from anon;
grant select, insert, update, delete on public.saves to authenticated;

-- The server sets the timestamp, so a device with a wrong clock can't win every merge.
create or replace function public.saves_touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists saves_touch_updated_at on public.saves;
create trigger saves_touch_updated_at
  before insert or update on public.saves
  for each row execute function public.saves_touch_updated_at();

-- "Delete my account and data" in Settings. Deleting the auth user cascades to the save.
-- security definer lets a signed-in player remove exactly one user: themselves.
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = (select auth.uid());
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
