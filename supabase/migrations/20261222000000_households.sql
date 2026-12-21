-- Feed the Jars: shared households.
--
-- Every signed-in player belongs to one household. A household holds one shared save: pay
-- amounts, partner names, what's in each jar, badges and paycheck check-ins. Two people who
-- join the same household see and edit the same numbers, each with their own login.
--
-- This replaces the per-player `saves` table from the previous migration.
--
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run again.

drop table if exists public.saves;
drop function if exists public.saves_touch_updated_at();

create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  data jsonb not null default '{}'::jsonb,
  -- Goes up by one on every save, so two people editing at once never silently overwrite
  -- each other: a save based on an old revision is refused and the app merges first.
  revision bigint not null default 0,
  invite_code text unique,
  invite_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint households_data_is_object check (jsonb_typeof(data) = 'object'),
  -- A household's save is small. The cap stops the table being used as free file storage.
  constraint households_data_size check (octet_length(data::text) <= 262144)
);

create table if not exists public.household_members (
  -- One household per player.
  user_id uuid primary key references auth.users (id) on delete cascade,
  household_id uuid not null references public.households (id) on delete cascade,
  -- Shown to the other members ("Shared with ..."), copied from the sign-in email on joining.
  email text,
  joined_at timestamptz not null default now()
);

create index if not exists household_members_household_idx
  on public.household_members (household_id);

-- The caller's household. security definer so the policies below can use it without
-- recursing into household_members' own policy.
create or replace function public.my_household_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select household_id from public.household_members where user_id = (select auth.uid());
$$;

-- Row level security is what keeps households apart: the app's publishable key is public, so
-- these policies are the only thing stopping one player from reading another household.
alter table public.households enable row level security;
alter table public.household_members enable row level security;

drop policy if exists "Members read their household" on public.households;
create policy "Members read their household" on public.households
  for select to authenticated using (id = (select public.my_household_id()));

drop policy if exists "Members see who else is in their household" on public.household_members;
create policy "Members see who else is in their household" on public.household_members
  for select to authenticated using (household_id = (select public.my_household_id()));

-- Reading goes through the policies above. Every write goes through the functions below,
-- so nobody can edit a row directly. Signed-out visitors get nothing at all.
revoke all on public.households from anon, authenticated;
revoke all on public.household_members from anon, authenticated;
grant select on public.households to authenticated;
grant select on public.household_members to authenticated;

-- Find the caller's household, creating one (with just them in it) on first sign-in.
create or replace function public.ensure_household()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  hid uuid;
  created uuid;
begin
  if uid is null then
    raise exception 'Sign in first.';
  end if;
  select household_id into hid from public.household_members where user_id = uid;
  if hid is not null then
    return hid;
  end if;
  insert into public.households default values returning id into created;
  insert into public.household_members (user_id, household_id, email)
    values (uid, created, (select auth.jwt() ->> 'email'))
    on conflict (user_id) do nothing;
  select household_id into hid from public.household_members where user_id = uid;
  if hid <> created then
    -- Another tab created one at the same moment; keep that one.
    delete from public.households where id = created;
  end if;
  return hid;
end;
$$;

-- Save the household, but only if nobody else saved since `expected_revision`.
-- Returns the new revision, or null when it was out of date (the app then merges and retries).
create or replace function public.save_household(expected_revision bigint, new_data jsonb)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  next_revision bigint;
begin
  if (select auth.uid()) is null then
    raise exception 'Sign in first.';
  end if;
  update public.households
    set data = new_data, revision = revision + 1, updated_at = now()
    where id = (select public.my_household_id()) and revision = expected_revision
    returning revision into next_revision;
  return next_revision;
end;
$$;

-- A one-time code for someone else to join this household. Lasts 7 days; a new code
-- replaces the old one.
create or replace function public.create_invite()
returns table (code text, expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  hid uuid := (select public.my_household_id());
  raw text := upper(substr(md5(gen_random_uuid()::text), 1, 12));
  new_code text := substr(raw, 1, 4) || '-' || substr(raw, 5, 4) || '-' || substr(raw, 9, 4);
begin
  if hid is null then
    raise exception 'Sign in first.';
  end if;
  update public.households
    set invite_code = new_code, invite_expires_at = now() + interval '7 days'
    where id = hid
    returning invite_code, invite_expires_at into code, expires_at;
  return next;
end;
$$;

-- Join the household an invite code belongs to. Leaves the caller's current household
-- (which is removed if nobody is left in it). The code can't be used twice.
create or replace function public.join_household(invite text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  target uuid;
begin
  if uid is null then
    raise exception 'Sign in first.';
  end if;
  select id into target from public.households
    where invite_code = upper(btrim(invite)) and invite_expires_at > now()
    for update;
  if target is null then
    raise exception 'That invite code is wrong or has expired. Ask for a new one.';
  end if;
  if exists (select 1 from public.household_members where user_id = uid and household_id = target) then
    return target;
  end if;
  if (select count(*) from public.household_members where household_id = target) >= 6 then
    raise exception 'That household is full.';
  end if;
  delete from public.household_members where user_id = uid;
  insert into public.household_members (user_id, household_id, email)
    values (uid, target, (select auth.jwt() ->> 'email'));
  update public.households set invite_code = null, invite_expires_at = null where id = target;
  return target;
end;
$$;

-- Leave the household. The app then starts a new one of your own from this device's numbers.
create or replace function public.leave_household()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.household_members where user_id = (select auth.uid());
$$;

-- A household nobody belongs to any more is deleted with its data.
create or replace function public.household_members_cleanup()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.households h
    where h.id = old.household_id
      and not exists (select 1 from public.household_members m where m.household_id = old.household_id);
  return null;
end;
$$;

drop trigger if exists household_members_cleanup on public.household_members;
create trigger household_members_cleanup
  after delete on public.household_members
  for each row execute function public.household_members_cleanup();

-- "Delete my account" in Settings. Deleting the auth user removes their membership, and the
-- household too if they were the last one in it. Other members keep the shared household.
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = (select auth.uid());
$$;

revoke execute on function public.my_household_id() from public, anon;
revoke execute on function public.ensure_household() from public, anon;
revoke execute on function public.save_household(bigint, jsonb) from public, anon;
revoke execute on function public.create_invite() from public, anon;
revoke execute on function public.join_household(text) from public, anon;
revoke execute on function public.leave_household() from public, anon;
revoke execute on function public.household_members_cleanup() from public, anon, authenticated;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.my_household_id() to authenticated;
grant execute on function public.ensure_household() to authenticated;
grant execute on function public.save_household(bigint, jsonb) to authenticated;
grant execute on function public.create_invite() to authenticated;
grant execute on function public.join_household(text) to authenticated;
grant execute on function public.leave_household() to authenticated;
grant execute on function public.delete_my_account() to authenticated;

-- Live updates: when one person saves, the other's open game refreshes within a second.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'households'
     ) then
    alter publication supabase_realtime add table public.households;
  end if;
end;
$$;
