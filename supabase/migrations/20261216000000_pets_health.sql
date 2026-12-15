create type public.pet_species as enum ('dog', 'cat', 'bird', 'reptile', 'rodent', 'rabbit', 'fish', 'other');
create type public.pet_sex as enum ('male', 'female', 'unknown');
create type public.deworming_kind as enum ('internal', 'external', 'both');
create type public.med_schedule as enum ('interval', 'as_needed', 'once');
create type public.med_log_status as enum ('given', 'skipped');
create type public.food_type as enum ('dry', 'wet', 'raw', 'homemade', 'seeds', 'live', 'other');
create type public.document_kind as enum ('vaccine_card', 'prescription', 'lab_result', 'invoice', 'other');

create table public.pets (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  species public.pet_species not null,
  species_other text check (species_other is null or species = 'other'),
  breed text,
  sex public.pet_sex not null default 'unknown',
  birth_date date,
  birth_date_is_estimated boolean default false,
  color text,
  microchip text,
  sterilized boolean,
  photo_path text,
  notes text,
  archived_at timestamptz,
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index pets_household_id_idx on public.pets (household_id);

-- In v1 a pet never changes household (v2 shares pets through can_access_pet instead).
create function public.guard_pet_household()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.household_id <> old.household_id then
    raise exception 'pet_household_immutable';
  end if;
  return new;
end;
$$;

create trigger pets_guard_household
  before update on public.pets
  for each row execute function public.guard_pet_household();

-- Pet access helpers. Every policy on pet data goes through these, never through household_id (v2: shared pets).
create function public.can_access_pet(p_pet_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.pets
    where id = p_pet_id and public.is_household_member(household_id)
  );
$$;

create function public.can_edit_pet(p_pet_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select public.household_role(household_id) in ('admin', 'editor')
     from public.pets where id = p_pet_id),
    false
  );
$$;

revoke execute on function public.can_access_pet(uuid), public.can_edit_pet(uuid), public.guard_pet_household() from public, anon;
grant execute on function public.can_access_pet(uuid), public.can_edit_pet(uuid) to authenticated;
revoke execute on function public.guard_pet_household() from authenticated;

alter table public.pets enable row level security;

-- created_by lets `insert ... returning` work: can_access_pet cannot see the row being inserted.
create policy "pets_select" on public.pets
  for select to authenticated
  using (public.can_access_pet(id) or created_by = (select auth.uid()));

-- Only policy that reads household_id: the row does not exist yet, so can_edit_pet cannot be used.
create policy "pets_insert" on public.pets
  for insert to authenticated
  with check (public.household_role(household_id) in ('admin', 'editor') and created_by = (select auth.uid()));

create policy "pets_update" on public.pets
  for update to authenticated
  using (public.can_edit_pet(id))
  with check (public.can_edit_pet(id));

create policy "pets_delete" on public.pets
  for delete to authenticated
  using (public.can_edit_pet(id));

create table public.vaccinations (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  vaccine_name text not null,
  applied_on date not null,
  next_due_on date,
  batch_number text,
  vet_name text,
  clinic text,
  notes text,
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.dewormings (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  kind public.deworming_kind not null,
  product text not null,
  applied_on date not null,
  next_due_on date,
  notes text,
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.medications (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  name text not null,
  dose_amount numeric,
  dose_unit text,
  route text,
  schedule_type public.med_schedule not null,
  interval_hours int check (interval_hours > 0),
  starts_at timestamptz not null,
  ends_at timestamptz,
  instructions text,
  prescribed_by text,
  active boolean not null default true,
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (schedule_type <> 'interval' or interval_hours is not null),
  check (ends_at is null or ends_at > starts_at)
);

create table public.medication_logs (
  id uuid primary key default gen_random_uuid(),
  medication_id uuid not null references public.medications (id) on delete cascade,
  -- Denormalized for RLS; guard_medication_log forces it to the medication's pet.
  pet_id uuid not null references public.pets (id) on delete cascade,
  status public.med_log_status not null,
  given_at timestamptz not null default now(),
  given_by uuid not null default auth.uid() references public.profiles (id),
  -- Phase 4 adds the FK to reminders(id) once that table exists.
  reminder_id uuid,
  notes text,
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function public.guard_medication_log()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_pet uuid;
begin
  select pet_id into v_pet from public.medications where id = new.medication_id;
  if v_pet is null then
    raise exception 'medication_not_found';
  end if;
  if new.pet_id is not null and new.pet_id <> v_pet then
    raise exception 'medication_log_pet_mismatch';
  end if;
  new.pet_id := v_pet;
  return new;
end;
$$;

create trigger medication_logs_guard
  before insert or update of medication_id, pet_id on public.medication_logs
  for each row execute function public.guard_medication_log();
revoke execute on function public.guard_medication_log() from public, anon, authenticated;

create table public.diets (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  food_name text not null,
  brand text,
  food_type public.food_type not null,
  daily_amount numeric,
  amount_unit text,
  meals_per_day int,
  started_on date not null,
  ended_on date,
  package_size numeric,
  package_unit text,
  notes text,
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.weight_logs (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  weight_kg numeric(6, 3) not null check (weight_kg > 0),
  measured_on date not null,
  notes text,
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.vet_visits (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  visited_on date not null,
  reason text not null,
  clinic text,
  vet_name text,
  diagnosis text,
  treatment text,
  next_visit_on date,
  notes text,
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  kind public.document_kind not null,
  title text,
  storage_path text not null,
  mime_type text not null check (mime_type in ('image/webp', 'image/jpeg', 'image/png', 'application/pdf')),
  size_bytes int not null check (size_bytes > 0 and size_bytes <= 5242880),
  taken_on date,
  vaccination_id uuid references public.vaccinations (id) on delete set null,
  vet_visit_id uuid references public.vet_visits (id) on delete set null,
  uploaded_by uuid not null default auth.uid() references public.profiles (id),
  created_by uuid not null default auth.uid() references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Files live under {pet_id}/ so storage policies can resolve the pet from the path.
  check (storage_path like pet_id::text || '/%')
);

create index vaccinations_pet_idx on public.vaccinations (pet_id, applied_on desc);
create index dewormings_pet_idx on public.dewormings (pet_id, applied_on desc);
create index medications_pet_idx on public.medications (pet_id, starts_at desc);
create index medication_logs_pet_idx on public.medication_logs (pet_id, given_at desc);
create index medication_logs_medication_idx on public.medication_logs (medication_id, given_at desc);
create index diets_pet_idx on public.diets (pet_id, started_on desc);
create index weight_logs_pet_idx on public.weight_logs (pet_id, measured_on desc);
create index vet_visits_pet_idx on public.vet_visits (pet_id, visited_on desc);
create index documents_pet_idx on public.documents (pet_id, created_at desc);
create index documents_vaccination_idx on public.documents (vaccination_id);
create index documents_vet_visit_idx on public.documents (vet_visit_id);

-- Same triggers and policies for every pet-owned table (medication_logs gets its own policies below).
do $$
declare
  t text;
begin
  foreach t in array array['pets', 'vaccinations', 'dewormings', 'medications', 'medication_logs', 'diets', 'weight_logs', 'vet_visits', 'documents']
  loop
    if t <> 'pets' then
      execute format('alter table public.%I enable row level security', t);
      execute format('create policy %I on public.%I for select to authenticated using (public.can_access_pet(pet_id))', t || '_select', t);
    end if;
    execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()', t || '_set_updated_at', t);
    if t not in ('pets', 'medication_logs') then
      execute format('create policy %I on public.%I for insert to authenticated with check (public.can_edit_pet(pet_id) and created_by = (select auth.uid()))', t || '_insert', t);
      execute format('create policy %I on public.%I for update to authenticated using (public.can_edit_pet(pet_id)) with check (public.can_edit_pet(pet_id))', t || '_update', t);
      execute format('create policy %I on public.%I for delete to authenticated using (public.can_edit_pet(pet_id))', t || '_delete', t);
    end if;
  end loop;
end;
$$;

-- Any member (viewers too) may log a dose, as themselves; only the author edits or deletes their log.
create policy "medication_logs_insert" on public.medication_logs
  for insert to authenticated
  with check (public.can_access_pet(pet_id) and given_by = (select auth.uid()) and created_by = (select auth.uid()));

create policy "medication_logs_update" on public.medication_logs
  for update to authenticated
  using (given_by = (select auth.uid()) and public.can_access_pet(pet_id))
  with check (given_by = (select auth.uid()) and public.can_access_pet(pet_id));

create policy "medication_logs_delete" on public.medication_logs
  for delete to authenticated
  using (given_by = (select auth.uid()) and public.can_access_pet(pet_id));
