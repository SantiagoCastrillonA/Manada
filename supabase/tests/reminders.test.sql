begin;
select plan(68);

-- a = admin, b = editor, c = viewer of household 1 (America/Bogota); x = admin of household 2 (Asia/Tokyo).
insert into auth.users (id, email, raw_user_meta_data, aud, role)
values
  ('00000000-0000-0000-0000-0000000000a1', 'a@example.com', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000b2', 'b@example.com', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000c3', 'c@example.com', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000d4', 'x@example.com', '{}', 'authenticated', 'authenticated');

insert into public.households (id, name, created_by, timezone) values
  ('11111111-1111-1111-1111-111111111111', 'Casa', '00000000-0000-0000-0000-0000000000a1', 'America/Bogota'),
  ('22222222-2222-2222-2222-222222222222', 'Otra', '00000000-0000-0000-0000-0000000000d4', 'Asia/Tokyo');
insert into public.household_members (household_id, user_id, role) values
  ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-0000000000b2', 'editor'),
  ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-0000000000c3', 'viewer');
insert into public.pets (id, household_id, name, species, created_by) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Rex', 'dog', '00000000-0000-0000-0000-0000000000a1'),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '22222222-2222-2222-2222-222222222222', 'Mochi', 'cat', '00000000-0000-0000-0000-0000000000d4');

-- next_occurrence
select is(public.next_occurrence('2027-03-10 08:00+00', '{"unit":"hour","every":8}'), '2027-03-10 16:00+00'::timestamptz, 'next_occurrence: horas');
select is(public.next_occurrence('2027-03-10 08:00+00', '{"unit":"day","every":2}'), '2027-03-12 08:00+00'::timestamptz, 'next_occurrence: días');
select is(public.next_occurrence('2027-03-10 08:00+00', '{"unit":"week","every":1}'), '2027-03-17 08:00+00'::timestamptz, 'next_occurrence: semanas');
select is(public.next_occurrence('2027-03-10 08:00+00', '{"unit":"month","every":1}'), '2027-04-10 08:00+00'::timestamptz, 'next_occurrence: meses');
select is(public.next_occurrence('2027-03-10 08:00+00', '{"unit":"year","every":1}'), '2028-03-10 08:00+00'::timestamptz, 'next_occurrence: años');
select is(public.next_occurrence('2027-01-31 08:00+00', '{"unit":"month","every":1}'), '2027-02-28 08:00+00'::timestamptz, 'next_occurrence: fin de mes');

-- Generation: vaccinations
insert into public.vaccinations (id, pet_id, vaccine_name, applied_on, next_due_on, created_by) values
  ('f0000000-0000-0000-0000-000000000001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Rabia', current_date, current_date + 30, '00000000-0000-0000-0000-0000000000a1');
select is((select next_at from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000001'),
  ((current_date + 30) + time '14:00') at time zone 'UTC', 'vacuna: 09:00 hora Bogotá (14:00 UTC)');
select is((select title || '|' || body || '|' || kind::text from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000001'),
  'Vacuna: Rabia — Rex|Toca hoy|vaccine', 'vacuna: título, cuerpo y tipo');
select ok((select created_by is null and active and household_id = '11111111-1111-1111-1111-111111111111' from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000001'),
  'vacuna: generado sin autor, activo y con el hogar de la mascota');

insert into public.vaccinations (id, pet_id, vaccine_name, applied_on, next_due_on, created_by) values
  ('f0000000-0000-0000-0000-000000000002', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'Triple', current_date, current_date + 30, '00000000-0000-0000-0000-0000000000d4');
select is((select next_at from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000002'),
  ((current_date + 30) + time '00:00') at time zone 'UTC', 'vacuna: 09:00 hora Tokio (00:00 UTC)');

update public.vaccinations set next_due_on = current_date + 40 where id = 'f0000000-0000-0000-0000-000000000001';
select is((select next_at from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000001'),
  ((current_date + 40) + time '14:00') at time zone 'UTC', 'vacuna: update recalcula next_at (misma fila)');
select is((select count(*)::int from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000001'), 1, 'vacuna: update no duplica');

update public.vaccinations set next_due_on = null where id = 'f0000000-0000-0000-0000-000000000001';
select is((select active from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000001'), false, 'vacuna: sin próxima fecha desactiva');
update public.vaccinations set next_due_on = current_date - 1 where id = 'f0000000-0000-0000-0000-000000000001';
select is((select active from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000001'), false, 'vacuna: fecha pasada desactiva');
update public.vaccinations set next_due_on = current_date + 5 where id = 'f0000000-0000-0000-0000-000000000001';
select is((select active from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000001'), true, 'vacuna: nueva fecha futura reactiva');
delete from public.vaccinations where id = 'f0000000-0000-0000-0000-000000000001';
select is((select active from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000001'), false, 'vacuna: borrar desactiva (la fila queda)');

-- Generation: dewormings and vet visits
insert into public.dewormings (id, pet_id, kind, product, applied_on, next_due_on, created_by) values
  ('f0000000-0000-0000-0000-000000000003', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'internal', 'Drontal', current_date, current_date + 20, '00000000-0000-0000-0000-0000000000a1');
select is((select kind::text || '|' || title from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000003'),
  'deworming|Desparasitación: Drontal — Rex', 'desparasitación genera recordatorio');
insert into public.vet_visits (id, pet_id, visited_on, reason, next_visit_on, created_by) values
  ('f0000000-0000-0000-0000-000000000004', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', current_date, 'Control', current_date + 15, '00000000-0000-0000-0000-0000000000a1');
select is((select kind::text || '|' || next_at::text from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000004'),
  'vet_appointment|' || (((current_date + 15) + time '14:00') at time zone 'UTC')::text, 'cita veterinaria genera recordatorio a las 09:00 locales');

-- Generation: medications
insert into public.medications (id, pet_id, name, dose_amount, dose_unit, route, schedule_type, interval_hours, starts_at, created_by) values
  ('f0000000-0000-0000-0000-000000000005', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Amoxicilina', 2.50, 'ml', 'oral', 'interval', 8, now() - interval '20 hours', '00000000-0000-0000-0000-0000000000a1');
select is((select recurrence from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000005'), '{"unit":"hour","every":8}'::jsonb, 'medicamento interval: recurrencia en horas');
select ok((select next_at >= now() and next_at < now() + interval '8 hours' and extract(epoch from next_at - (now() - interval '20 hours')) % 28800 = 0
  from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000005'), 'medicamento interval: primera toma >= ahora sobre la rejilla de starts_at');
select is((select title || '|' || body from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000005'),
  'Medicamento: Amoxicilina — Rex|2.5 ml · oral', 'medicamento: título y dosis');
update public.medications set ends_at = now() - interval '1 hour' where id = 'f0000000-0000-0000-0000-000000000005';
select is((select active from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000005'), false, 'medicamento: ends_at pasado desactiva');
update public.medications set ends_at = null, active = false where id = 'f0000000-0000-0000-0000-000000000005';
update public.medications set active = true where id = 'f0000000-0000-0000-0000-000000000005';
select is((select active from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000005'), true, 'medicamento: reactivado vuelve a generar');
update public.medications set active = false where id = 'f0000000-0000-0000-0000-000000000005';
select is((select active from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000005'), false, 'medicamento: active=false desactiva');
insert into public.medications (id, pet_id, name, schedule_type, starts_at, created_by) values
  ('f0000000-0000-0000-0000-000000000006', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Pastilla', 'once', now() + interval '2 days', '00000000-0000-0000-0000-0000000000a1'),
  ('f0000000-0000-0000-0000-000000000007', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Jarabe', 'as_needed', now(), '00000000-0000-0000-0000-0000000000a1');
select ok((select recurrence is null and next_at = now() + interval '2 days' from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000006'), 'medicamento once: único en starts_at');
select is((select count(*)::int from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000007'), 0, 'medicamento as_needed: sin recordatorio');

-- Generation: diets (10 kg / 200 g per day = 50 days; reminder 3 days before the end)
insert into public.diets (id, pet_id, food_name, food_type, started_on, daily_amount, amount_unit, package_size, package_unit, created_by) values
  ('f0000000-0000-0000-0000-000000000008', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Croquetas', 'dry', current_date, 200, 'g', 10, 'kg', '00000000-0000-0000-0000-0000000000a1');
select is((select next_at from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000008'),
  ((current_date + 47) + time '14:00') at time zone 'UTC', 'dieta: avisa 3 días antes de agotarse (g vs kg)');
select is((select title from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000008'), 'Se acaba la comida de Rex', 'dieta: título');
insert into public.diets (id, pet_id, food_name, food_type, started_on, daily_amount, amount_unit, package_size, package_unit, created_by) values
  ('f0000000-0000-0000-0000-000000000009', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Latas', 'wet', current_date, 200, 'g', 10, 'latas', '00000000-0000-0000-0000-0000000000a1'),
  ('f0000000-0000-0000-0000-00000000000a', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Viejo', 'dry', current_date - 100, 200, 'g', 10, 'kg', '00000000-0000-0000-0000-0000000000a1');
select is((select count(*)::int from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000009'), 0, 'dieta: unidades incompatibles no generan');
select is((select count(*)::int from public.reminders where source_id = 'f0000000-0000-0000-0000-00000000000a'), 0, 'dieta: agotamiento ya pasado no genera');
update public.diets set ended_on = current_date where id = 'f0000000-0000-0000-0000-000000000008';
select is((select active from public.reminders where source_id = 'f0000000-0000-0000-0000-000000000008'), false, 'dieta: terminar desactiva');

-- claim_due_reminders. Start clean, then one row per scenario.
delete from public.reminders;
insert into public.reminders (id, pet_id, kind, title, next_at, recurrence, ends_at, active, snoozed_until, created_by) values
  ('c0000000-0000-0000-0000-000000000001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'custom', 'unico', now() - interval '1 minute', null, null, true, null, null),
  ('c0000000-0000-0000-0000-000000000002', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'custom', 'recurrente', now() - interval '5 hours', '{"unit":"hour","every":1}', null, true, null, null),
  ('c0000000-0000-0000-0000-000000000003', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'custom', 'termina', now() - interval '30 minutes', '{"unit":"hour","every":1}', now() - interval '10 minutes', true, null, null),
  ('c0000000-0000-0000-0000-000000000004', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'custom', 'snooze futuro-next', now() + interval '1 day', null, null, true, now() - interval '1 minute', null),
  ('c0000000-0000-0000-0000-000000000005', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'custom', 'snooze unico', now() - interval '1 hour', null, null, true, now() - interval '1 minute', null),
  ('c0000000-0000-0000-0000-000000000006', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'custom', 'inactivo', now() - interval '1 hour', null, null, false, null, null),
  ('c0000000-0000-0000-0000-000000000007', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'custom', 'futuro', now() + interval '1 hour', null, null, true, null, null),
  ('c0000000-0000-0000-0000-000000000008', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'custom', 'vencido en snooze', now() - interval '1 hour', null, null, true, now() + interval '10 minutes', null);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}', true);
select throws_ok($$select * from public.claim_due_reminders()$$, '42501', null, 'authenticated no ejecuta claim_due_reminders');
reset role;
set local role anon;
select throws_ok($$select * from public.claim_due_reminders()$$, '42501', null, 'anon no ejecuta claim_due_reminders');
reset role;

set local role service_role;
create temp table claimed as select * from public.claim_due_reminders();
reset role;

select is((select array_agg(reminder_id order by reminder_id) from claimed),
  array['c0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000003',
        'c0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000005']::uuid[],
  'claim: solo vencidos y snooze cumplido (no inactivos, futuros ni snooze pendiente)');
select is((select pet_name || '|' || title || '|' || household_id::text from claimed where reminder_id = 'c0000000-0000-0000-0000-000000000001'),
  'Rex|unico|11111111-1111-1111-1111-111111111111', 'claim: devuelve mascota, título y hogar');
select ok((select not active and last_sent_at is not null from public.reminders where id = 'c0000000-0000-0000-0000-000000000001'), 'claim: único se marca enviado y se desactiva');
select ok((select active and next_at > now() and next_at <= now() + interval '1 hour' and last_sent_at is not null from public.reminders where id = 'c0000000-0000-0000-0000-000000000002'),
  'claim: recurrente con retraso avanza más allá de ahora (una sola notificación)');
select is((select active from public.reminders where id = 'c0000000-0000-0000-0000-000000000003'), false, 'claim: ends_at desactiva');
select ok((select active and snoozed_until is null and next_at = now() + interval '1 day' from public.reminders where id = 'c0000000-0000-0000-0000-000000000004'),
  'claim: snooze se reenvía, limpia snooze y no mueve next_at futuro');
select is((select active from public.reminders where id = 'c0000000-0000-0000-0000-000000000005'), false, 'claim: snooze de un único ya vencido lo desactiva');
select ok((select snoozed_until is not null and active and last_sent_at is null from public.reminders where id = 'c0000000-0000-0000-0000-000000000008'), 'claim: snooze pendiente no se toca');
set local role service_role;
select is((select count(*)::int from public.claim_due_reminders()), 0, 'claim: segundo disparo inmediato no reclama nada');
reset role;

-- RLS on reminders
delete from public.reminders;
insert into public.reminders (id, pet_id, kind, title, next_at, created_by) values
  ('c0000000-0000-0000-0000-000000000010', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'custom', 'manual', now() + interval '1 day', '00000000-0000-0000-0000-0000000000a1');
insert into public.medications (id, pet_id, name, schedule_type, interval_hours, starts_at, created_by) values
  ('f0000000-0000-0000-0000-00000000000b', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Dosis', 'interval', 12, now() + interval '1 hour', '00000000-0000-0000-0000-0000000000a1');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000d4", "role": "authenticated"}', true);
select is((select count(*)::int from public.reminders where pet_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'), 0, 'ajeno no ve recordatorios');
select throws_ok(
  $$insert into public.reminders (pet_id, kind, title, next_at) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'custom', 'x', now())$$,
  '42501', null, 'ajeno no crea recordatorios');
select throws_ok($$select public.snooze_reminder('c0000000-0000-0000-0000-000000000010')$$, 'P0001', 'reminder_not_found', 'ajeno no pospone');
select throws_ok(
  $$select public.log_dose_from_reminder((select id from public.reminders where source_id = 'f0000000-0000-0000-0000-00000000000b'))$$,
  'P0001', 'reminder_not_found', 'ajeno no registra dosis desde recordatorio');

select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000c3", "role": "authenticated"}', true);
select is((select count(*)::int from public.reminders), 2, 'viewer ve recordatorios');
select throws_ok(
  $$insert into public.reminders (pet_id, kind, title, next_at) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'custom', 'x', now())$$,
  '42501', null, 'viewer no crea recordatorios custom');
select ok((select public.snooze_reminder('c0000000-0000-0000-0000-000000000010')) > now(), 'viewer puede posponer');
select is(public.snooze_reminder('c0000000-0000-0000-0000-000000000010', 5000), now() + interval '1440 minutes', 'snooze: máximo 1440 minutos');
select is(public.snooze_reminder('c0000000-0000-0000-0000-000000000010', 0), now() + interval '1 minute', 'snooze: mínimo 1 minuto');
select throws_ok($$select public.log_dose_from_reminder('c0000000-0000-0000-0000-000000000010')$$, 'P0001', 'not_a_medication_reminder', 'log_dose: solo recordatorios de medicamento');
select lives_ok(
  $$create temp table dose as select public.log_dose_from_reminder((select id from public.reminders where source_id = 'f0000000-0000-0000-0000-00000000000b')) as id$$,
  'viewer registra dosis desde el recordatorio');
select ok(
  (select given_by = '00000000-0000-0000-0000-0000000000c3' and status = 'given'
     and medication_id = 'f0000000-0000-0000-0000-00000000000b'
     and reminder_id = (select id from public.reminders where source_id = 'f0000000-0000-0000-0000-00000000000b')
   from public.medication_logs where id = (select id from dose)),
  'la dosis queda con given_by, medicamento y reminder_id');

select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000b2", "role": "authenticated"}', true);
select lives_ok(
  $$insert into public.reminders (id, pet_id, kind, title, next_at) values ('c0000000-0000-0000-0000-000000000011', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'custom', 'mio', now() + interval '1 day')$$,
  'editor crea recordatorio custom');
select is((select household_id from public.reminders where id = 'c0000000-0000-0000-0000-000000000011'), '11111111-1111-1111-1111-111111111111'::uuid, 'household_id se fuerza al de la mascota');
select throws_ok(
  $$update public.reminders set household_id = '22222222-2222-2222-2222-222222222222' where id = 'c0000000-0000-0000-0000-000000000011'$$,
  'P0001', 'reminder_household_immutable', 'household_id no se puede cambiar');
select throws_ok(
  $$insert into public.reminders (pet_id, kind, title, next_at, source_type, source_id) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'custom', 'x', now(), 'diet', gen_random_uuid())$$,
  '42501', null, 'editor no fabrica recordatorios generados');

-- push_subscriptions
select lives_ok($$select public.register_push_subscription('https://push.example/abc', 'p', 'a', 'UA-1')$$, 'editor registra suscripción');
select is((select count(*)::int from public.push_subscriptions), 1, 'usuario ve su suscripción');
select throws_ok(
  $$insert into public.push_subscriptions (user_id, endpoint, p256dh, auth) values ('00000000-0000-0000-0000-0000000000a1', 'https://push.example/zzz', 'p', 'a')$$,
  '42501', null, 'no se inserta suscripción a nombre de otro');
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}', true);
select is((select count(*)::int from public.push_subscriptions), 0, 'otro usuario no ve suscripciones ajenas');
select lives_ok($$select public.register_push_subscription('https://push.example/abc', 'p2', 'a2', 'UA-2')$$, 'otro usuario registra el mismo endpoint');
select is((select count(*)::int from public.push_subscriptions where p256dh = 'p2' and last_used_at is not null), 1, 'el endpoint se reasigna al nuevo usuario');
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000b2", "role": "authenticated"}', true);
select is((select count(*)::int from public.push_subscriptions), 0, 'el usuario anterior ya no la ve');
reset role;
set local role anon;
select throws_ok($$select public.register_push_subscription('https://push.example/q', 'p', 'a', null)$$, '42501', null, 'anon no registra suscripciones');
reset role;

select is((select count(*)::int from public.push_subscriptions), 1, 'una sola fila por endpoint');
delete from public.reminders where source_id = 'f0000000-0000-0000-0000-00000000000b';
select is((select reminder_id from public.medication_logs where medication_id = 'f0000000-0000-0000-0000-00000000000b'), null, 'borrar el recordatorio deja reminder_id en null');

select * from finish();
rollback;
