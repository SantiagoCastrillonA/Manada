begin;
select plan(7);

-- Two users; the trigger must create their profiles.
insert into auth.users (id, email, raw_user_meta_data, aud, role)
values
  ('00000000-0000-0000-0000-0000000000a1', 'ana@example.com', '{"display_name": "Ana"}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000b2', 'beto@example.com', '{}', 'authenticated', 'authenticated');

select is(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-0000000000a1'),
  'Ana',
  'trigger crea perfil con display_name de los metadatos'
);

select is(
  (select display_name from public.profiles where id = '00000000-0000-0000-0000-0000000000b2'),
  'beto',
  'trigger usa la parte local del correo como respaldo'
);

-- Act as Ana.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}', true);

select is(
  (select count(*)::int from public.profiles),
  1,
  'un usuario solo ve un perfil'
);

select is(
  (select id from public.profiles),
  '00000000-0000-0000-0000-0000000000a1'::uuid,
  'ese perfil es el propio'
);

select lives_ok(
  $$update public.profiles set display_name = 'Ana M.' where id = '00000000-0000-0000-0000-0000000000a1'$$,
  'puede editar su propio perfil'
);

-- Editing someone else's profile affects zero rows.
update public.profiles set display_name = 'Hackeado' where id = '00000000-0000-0000-0000-0000000000b2';

select is(
  (select count(*)::int from public.profiles where display_name = 'Hackeado'),
  0,
  'no puede editar el perfil ajeno'
);

select throws_ok(
  $$insert into public.profiles (id, display_name) values (gen_random_uuid(), 'X')$$,
  '42501',
  null,
  'no puede insertar perfiles'
);

select * from finish();
rollback;
