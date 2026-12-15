create type public.household_role as enum ('admin', 'editor', 'viewer');

create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 80),
  timezone text not null default 'America/Bogota',
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger households_set_updated_at
  before update on public.households
  for each row execute function public.set_updated_at();

create table public.household_members (
  household_id uuid not null references public.households (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.household_role not null default 'editor',
  notifications_enabled boolean not null default true,
  joined_at timestamptz not null default now(),
  primary key (household_id, user_id)
);

create index household_members_user_id_idx on public.household_members (user_id);

-- 8 readable characters (no 0/O/1/I) from a CSPRNG (uuid v4 bytes; bytes 6 and 8 carry fixed bits, so skipped).
create function public.generate_invite_code()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  bytes bytea := uuid_send(gen_random_uuid());
  code text := '';
  i int;
begin
  for i in 0..7 loop
    code := code || substr(alphabet, (get_byte(bytes, case when i < 6 then i else i + 3 end) % 32) + 1, 1);
  end loop;
  return code;
end;
$$;

create table public.household_invites (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  code text not null unique default public.generate_invite_code(),
  role public.household_role not null default 'editor',
  created_by uuid not null default auth.uid() references public.profiles (id),
  expires_at timestamptz not null default now() + interval '7 days',
  max_uses int not null default 1 check (max_uses > 0),
  uses int not null default 0 check (uses >= 0),
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index household_invites_household_id_idx on public.household_invites (household_id);

-- Membership helpers. security definer so policies on household_members can call them without RLS recursion.
-- TODO(phase 3): can_access_pet / can_edit_pet go with the pets table, built on these two.
create function public.is_household_member(p_household_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.household_members
    where household_id = p_household_id and user_id = (select auth.uid())
  );
$$;

create function public.household_role(p_household_id uuid)
returns public.household_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.household_members
  where household_id = p_household_id and user_id = (select auth.uid());
$$;

-- True when p_user_id is in a household the caller belongs to (used by the profiles policy).
create function public.shares_household_with(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.household_members mine
    join public.household_members theirs using (household_id)
    where mine.user_id = (select auth.uid()) and theirs.user_id = p_user_id
  );
$$;

-- The creator becomes admin of the new household.
create function public.handle_new_household()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.household_members (household_id, user_id, role)
  values (new.id, new.created_by, 'admin');
  return new;
end;
$$;

create trigger on_household_created
  after insert on public.households
  for each row execute function public.handle_new_household();

-- A household never loses its last admin; members cannot promote themselves or move rows.
create function public.guard_household_members()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if new.household_id <> old.household_id or new.user_id <> old.user_id then
      raise exception 'member_immutable_keys';
    end if;
    if new.role <> old.role
      and (select auth.uid()) is not null
      and public.household_role(old.household_id) is distinct from 'admin' then
      raise exception 'forbidden_role_change';
    end if;
  end if;

  if old.role = 'admin'
    and (tg_op = 'DELETE' or new.role <> 'admin')
    -- When the whole household is being deleted (cascade) its row is already gone.
    and exists (select 1 from public.households where id = old.household_id)
    and not exists (
      select 1 from public.household_members
      where household_id = old.household_id and role = 'admin' and user_id <> old.user_id
    ) then
    raise exception 'last_admin';
  end if;

  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

create trigger household_members_guard
  before update or delete on public.household_members
  for each row execute function public.guard_household_members();

create function public.accept_invite(p_code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_invite public.household_invites;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  select * into v_invite from public.household_invites
  where code = upper(trim(p_code)) for update;

  if not found then raise exception 'invite_not_found'; end if;
  if v_invite.revoked_at is not null then raise exception 'invite_revoked'; end if;
  if v_invite.expires_at <= now() then raise exception 'invite_expired'; end if;
  if v_invite.uses >= v_invite.max_uses then raise exception 'invite_exhausted'; end if;
  if public.is_household_member(v_invite.household_id) then raise exception 'already_member'; end if;

  insert into public.household_members (household_id, user_id, role)
  values (v_invite.household_id, v_user, v_invite.role);
  update public.household_invites set uses = uses + 1 where id = v_invite.id;

  return v_invite.household_id;
end;
$$;

-- Function privileges: nothing for anon/public; trigger functions are not callable at all.
revoke execute on function
  public.is_household_member(uuid),
  public.household_role(uuid),
  public.shares_household_with(uuid),
  public.accept_invite(text),
  public.generate_invite_code(),
  public.handle_new_household(),
  public.guard_household_members()
from public, anon;
grant execute on function
  public.is_household_member(uuid),
  public.household_role(uuid),
  public.shares_household_with(uuid),
  public.accept_invite(text),
  public.generate_invite_code()
to authenticated;
revoke execute on function public.handle_new_household(), public.guard_household_members() from authenticated;

alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.household_invites enable row level security;

-- created_by is allowed in select so `insert ... returning` works before the trigger's membership row is visible.
create policy "households_select" on public.households
  for select to authenticated
  using (public.is_household_member(id) or created_by = (select auth.uid()));

create policy "households_insert" on public.households
  for insert to authenticated
  with check (created_by = (select auth.uid()));

create policy "households_update_admin" on public.households
  for update to authenticated
  using (public.household_role(id) = 'admin')
  with check (public.household_role(id) = 'admin');

create policy "households_delete_admin" on public.households
  for delete to authenticated
  using (public.household_role(id) = 'admin');

create policy "household_members_select" on public.household_members
  for select to authenticated
  using (public.is_household_member(household_id));

create policy "household_members_insert_admin" on public.household_members
  for insert to authenticated
  with check (public.household_role(household_id) = 'admin');

-- Admins edit anyone; every member may edit their own row (notifications). Role changes are guarded by the trigger.
create policy "household_members_update" on public.household_members
  for update to authenticated
  using (public.household_role(household_id) = 'admin' or user_id = (select auth.uid()))
  with check (public.household_role(household_id) = 'admin' or user_id = (select auth.uid()));

-- Admins remove anyone; anyone may leave. The trigger protects the last admin.
create policy "household_members_delete" on public.household_members
  for delete to authenticated
  using (public.household_role(household_id) = 'admin' or user_id = (select auth.uid()));

create policy "household_invites_select_admin" on public.household_invites
  for select to authenticated
  using (public.household_role(household_id) = 'admin');

create policy "household_invites_insert_admin" on public.household_invites
  for insert to authenticated
  with check (public.household_role(household_id) = 'admin' and created_by = (select auth.uid()));

create policy "household_invites_update_admin" on public.household_invites
  for update to authenticated
  using (public.household_role(household_id) = 'admin')
  with check (public.household_role(household_id) = 'admin');

-- Housemates can see each other's profile.
create policy "profiles_select_household" on public.profiles
  for select to authenticated
  using (public.shares_household_with(id));
