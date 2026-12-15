begin;
select plan(37);

-- a = admin, b = editor, c = viewer of household 1; x = admin of household 2 (outsider).
insert into auth.users (id, email, raw_user_meta_data, aud, role)
values
  ('00000000-0000-0000-0000-0000000000a1', 'a@example.com', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000b2', 'b@example.com', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000c3', 'c@example.com', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000d4', 'x@example.com', '{}', 'authenticated', 'authenticated');

insert into public.households (id, name, created_by) values
  ('11111111-1111-1111-1111-111111111111', 'Casa', '00000000-0000-0000-0000-0000000000a1'),
  ('22222222-2222-2222-2222-222222222222', 'Otra', '00000000-0000-0000-0000-0000000000d4');
insert into public.household_members (household_id, user_id, role) values
  ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-0000000000b2', 'editor'),
  ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-0000000000c3', 'viewer');

-- Fixture as superuser: one pet with one row in every health table.
insert into public.pets (id, household_id, name, species, created_by) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Rex', 'dog', '00000000-0000-0000-0000-0000000000a1');
insert into public.vaccinations (pet_id, vaccine_name, applied_on, created_by) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Rabia', '2026-01-01', '00000000-0000-0000-0000-0000000000a1');
insert into public.dewormings (pet_id, kind, product, applied_on, created_by) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'internal', 'X', '2026-01-01', '00000000-0000-0000-0000-0000000000a1');
insert into public.medications (id, pet_id, name, schedule_type, interval_hours, starts_at, created_by) values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Med', 'interval', 8, now(), '00000000-0000-0000-0000-0000000000a1');
insert into public.medication_logs (medication_id, status, given_by, created_by) values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'given', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000a1');
insert into public.diets (pet_id, food_name, food_type, started_on, created_by) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Croquetas', 'dry', '2026-01-01', '00000000-0000-0000-0000-0000000000a1');
insert into public.weight_logs (pet_id, weight_kg, measured_on, created_by) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 12.5, '2026-01-01', '00000000-0000-0000-0000-0000000000a1');
insert into public.vet_visits (pet_id, visited_on, reason, created_by) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2026-01-01', 'Control', '00000000-0000-0000-0000-0000000000a1');
insert into public.documents (pet_id, kind, storage_path, mime_type, size_bytes, created_by, uploaded_by) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'other', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/doc.pdf', 'application/pdf', 1000,
   '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000a1');
insert into storage.objects (bucket_id, name) values
  ('pet-files', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/doc.pdf'),
  ('pet-files', 'not-a-uuid/doc.pdf');

-- Outsider: sees nothing, anywhere.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000d4", "role": "authenticated"}', true);

select is((select count(*)::int from public.pets), 0, 'ajeno no ve mascotas');
select is((select count(*)::int from public.vaccinations), 0, 'ajeno no ve vacunas');
select is((select count(*)::int from public.dewormings), 0, 'ajeno no ve desparasitaciones');
select is((select count(*)::int from public.medications), 0, 'ajeno no ve medicamentos');
select is((select count(*)::int from public.medication_logs), 0, 'ajeno no ve dosis');
select is((select count(*)::int from public.diets), 0, 'ajeno no ve dietas');
select is((select count(*)::int from public.weight_logs), 0, 'ajeno no ve pesos');
select is((select count(*)::int from public.vet_visits), 0, 'ajeno no ve visitas');
select is((select count(*)::int from public.documents), 0, 'ajeno no ve documentos');
select is((select count(*)::int from storage.objects where bucket_id = 'pet-files'), 0, 'ajeno no ve archivos ni la ruta no-uuid');
select throws_ok(
  $$insert into public.pets (household_id, name, species) values ('11111111-1111-1111-1111-111111111111', 'Intruso', 'cat')$$,
  '42501', null, 'ajeno no crea mascotas en otro hogar'
);
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('pet-files', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/x.pdf')$$,
  '42501', null, 'ajeno no sube archivos'
);
select throws_ok(
  $$insert into public.medication_logs (medication_id, status) values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'given')$$,
  'P0001', 'medication_not_found', 'ajeno no registra dosis (no ve el medicamento)'
);

-- Viewer: reads, cannot write pets/health/storage, but can log doses as themselves.
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000c3", "role": "authenticated"}', true);

select is((select count(*)::int from public.pets), 1, 'viewer ve la mascota');
select is((select count(*)::int from storage.objects where bucket_id = 'pet-files'), 1, 'viewer ve el archivo (la ruta no-uuid no da acceso ni error)');
select throws_ok(
  $$insert into public.pets (household_id, name, species) values ('11111111-1111-1111-1111-111111111111', 'Nuevo', 'cat')$$,
  '42501', null, 'viewer no crea mascotas'
);
update public.pets set name = 'Hackeado';
select is((select name from public.pets), 'Rex', 'viewer no edita mascotas');
select throws_ok(
  $$insert into public.weight_logs (pet_id, weight_kg, measured_on) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 10, '2026-02-01')$$,
  '42501', null, 'viewer no crea registros de salud'
);
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('pet-files', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/x.pdf')$$,
  '42501', null, 'viewer no sube archivos'
);
select lives_ok(
  $$insert into public.medication_logs (medication_id, status) values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'given')$$,
  'viewer registra una dosis'
);
select is(
  (select pet_id from public.medication_logs where given_by = '00000000-0000-0000-0000-0000000000c3'),
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid,
  'el trigger fija el pet_id de la dosis'
);
select throws_ok(
  $$insert into public.medication_logs (medication_id, status, given_by) values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'given', '00000000-0000-0000-0000-0000000000a1')$$,
  '42501', null, 'viewer no registra dosis a nombre de otro'
);
update public.medication_logs set notes = 'hack' where given_by = '00000000-0000-0000-0000-0000000000a1';
select is((select count(*)::int from public.medication_logs where notes = 'hack'), 0, 'viewer no edita la dosis de otro');
select lives_ok(
  $$update public.medication_logs set notes = 'ok' where given_by = '00000000-0000-0000-0000-0000000000c3'$$,
  'viewer edita su propia dosis'
);

-- Editor: edits everything, not another household, cannot move the pet.
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000b2", "role": "authenticated"}', true);

select lives_ok(
  $$insert into public.weight_logs (pet_id, weight_kg, measured_on) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 13, '2026-02-01')$$,
  'editor crea registros de salud'
);
select lives_ok(
  $$update public.pets set name = 'Max' where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'$$,
  'editor edita la mascota'
);
select is((select name from public.pets), 'Max', 'el cambio del editor se aplico');
select lives_ok(
  $$insert into storage.objects (bucket_id, name) values ('pet-files', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/avatar.webp')$$,
  'editor sube archivos'
);
select throws_ok(
  $$update public.pets set household_id = '22222222-2222-2222-2222-222222222222' where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'$$,
  null, null, 'no se mueve una mascota a otro hogar'
);
select throws_ok(
  $$insert into public.documents (pet_id, kind, storage_path, mime_type, size_bytes) values
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'other', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/a.pdf', 'application/pdf', 5242881)$$,
  '23514', null, 'documents rechaza mas de 5 MB'
);
select throws_ok(
  $$insert into public.documents (pet_id, kind, storage_path, mime_type, size_bytes) values
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'other', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/a.exe', 'application/x-msdownload', 100)$$,
  '23514', null, 'documents rechaza mime no permitido'
);
select throws_ok(
  $$insert into public.documents (pet_id, kind, storage_path, mime_type, size_bytes) values
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'other', 'cccccccc-cccc-cccc-cccc-cccccccccccc/a.pdf', 'application/pdf', 100)$$,
  '23514', null, 'documents exige storage_path bajo pet_id/'
);
select throws_ok(
  $$insert into public.medications (pet_id, name, schedule_type, starts_at) values
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'M', 'interval', now())$$,
  '23514', null, 'medicamento por intervalo exige interval_hours'
);
select throws_ok(
  $$insert into public.pets (household_id, name, species, species_other) values
    ('11111111-1111-1111-1111-111111111111', 'Z', 'dog', 'loro')$$,
  '23514', null, 'species_other solo con species = other'
);

select lives_ok(
  $$with ins as (
      insert into public.pets (name, species, household_id)
      values ('Mishi', 'cat', '11111111-1111-1111-1111-111111111111') returning id
    ) select id from ins$$,
  'editor crea mascota con returning'
);

-- Deleting the pet cascades to every health table.
select lives_ok(
  $$delete from public.pets where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'$$,
  'editor borra la mascota'
);
reset role;
select is(
  (select (select count(*) from public.vaccinations) + (select count(*) from public.dewormings)
        + (select count(*) from public.medications) + (select count(*) from public.medication_logs)
        + (select count(*) from public.diets) + (select count(*) from public.weight_logs)
        + (select count(*) from public.vet_visits) + (select count(*) from public.documents))::int,
  0,
  'borrar la mascota borra en cascada sus registros'
);

select * from finish();
rollback;
