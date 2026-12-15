begin;
select plan(26);

-- a = admin, b = editor, c = viewer (same household); x = outsider; y = joins through invites.
insert into auth.users (id, email, raw_user_meta_data, aud, role)
values
  ('00000000-0000-0000-0000-0000000000a1', 'a@example.com', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000b2', 'b@example.com', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000c3', 'c@example.com', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000d4', 'x@example.com', '{}', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-0000000000e5', 'y@example.com', '{}', 'authenticated', 'authenticated');

-- Creating a household as Ana (through RLS) must make her admin and `returning` must work.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}', true);

create temp table h on commit drop as
  with ins as (
    insert into public.households (id, name, created_by)
    values ('11111111-1111-1111-1111-111111111111', 'Casa', '00000000-0000-0000-0000-0000000000a1')
    returning id
  ) select id from ins;
grant select on h to authenticated;

select is(
  (select role::text from public.household_members where user_id = '00000000-0000-0000-0000-0000000000a1'),
  'admin',
  'el trigger agrega al creador como admin'
);

select throws_ok(
  $$insert into public.households (name, created_by) values ('Falso', '00000000-0000-0000-0000-0000000000b2')$$,
  '42501', null,
  'no se puede crear un hogar a nombre de otro'
);

-- Admin adds members and creates invites.
select lives_ok(
  $$insert into public.household_members (household_id, user_id, role) values
    ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-0000000000b2', 'editor'),
    ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-0000000000c3', 'viewer')$$,
  'admin agrega miembros'
);

select lives_ok(
  $$insert into public.household_invites (household_id, code, max_uses) values ('11111111-1111-1111-1111-111111111111', 'GOODCODE', 1)$$,
  'admin crea invitaciones'
);

select lives_ok(
  $$insert into public.household_invites (household_id) values ('11111111-1111-1111-1111-111111111111')$$,
  'admin crea invitacion con codigo generado'
);

select matches(
  (select code from public.household_invites where code <> 'GOODCODE'),
  '^[2-9A-HJ-NP-Z]{8}$',
  'codigo generado: 8 caracteres legibles'
);

select is(
  (select count(*)::int from public.profiles),
  3,
  'admin ve los perfiles de sus companeros de hogar (y el suyo)'
);

-- Outsider sees nothing.
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000d4", "role": "authenticated"}', true);

select is((select count(*)::int from public.households), 0, 'ajeno no ve hogares');
select is((select count(*)::int from public.household_members), 0, 'ajeno no ve miembros');
select is((select count(*)::int from public.household_invites), 0, 'ajeno no ve invitaciones');
select is((select count(*)::int from public.profiles), 1, 'ajeno solo ve su perfil');

-- Viewer / editor cannot manage members or invites.
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000c3", "role": "authenticated"}', true);

select is((select count(*)::int from public.household_invites), 0, 'viewer no ve invitaciones');
select throws_ok(
  $$insert into public.household_invites (household_id) values ('11111111-1111-1111-1111-111111111111')$$,
  '42501', null,
  'viewer no crea invitaciones'
);
select throws_ok(
  $$update public.household_members set role = 'admin' where user_id = '00000000-0000-0000-0000-0000000000c3'$$,
  'P0001', 'forbidden_role_change',
  'viewer no puede ascenderse'
);

select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000b2", "role": "authenticated"}', true);

delete from public.household_members where user_id = '00000000-0000-0000-0000-0000000000c3';
select is(
  (select count(*)::int from public.household_members),
  3,
  'editor no expulsa miembros'
);
update public.households set name = 'Hackeado' where id = '11111111-1111-1111-1111-111111111111';
select is((select name from public.households), 'Casa', 'editor no edita el hogar');
select lives_ok(
  $$update public.household_members set notifications_enabled = false where user_id = '00000000-0000-0000-0000-0000000000b2'$$,
  'miembro edita sus notificaciones'
);

-- Last admin protection.
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}', true);

select throws_ok(
  $$update public.household_members set role = 'editor' where user_id = '00000000-0000-0000-0000-0000000000a1'$$,
  'P0001', 'last_admin',
  'no se puede degradar al ultimo admin'
);
select throws_ok(
  $$delete from public.household_members where user_id = '00000000-0000-0000-0000-0000000000a1'$$,
  'P0001', 'last_admin',
  'el ultimo admin no puede salir ni ser borrado'
);

-- Invites: valid, then exhausted, expired, revoked.
reset role;
insert into public.household_invites (household_id, code, expires_at)
  values ('11111111-1111-1111-1111-111111111111', 'OLDCODE2', now() - interval '1 day');
insert into public.household_invites (household_id, code, revoked_at)
  values ('11111111-1111-1111-1111-111111111111', 'REVOKED2', now());
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000e5", "role": "authenticated"}', true);

select throws_ok($$select public.accept_invite('OLDCODE2')$$, 'P0001', 'invite_expired', 'invitacion vencida falla');
select throws_ok($$select public.accept_invite('REVOKED2')$$, 'P0001', 'invite_revoked', 'invitacion revocada falla');
select throws_ok($$select public.accept_invite('NOPE1234')$$, 'P0001', 'invite_not_found', 'codigo inexistente falla');
select is(
  public.accept_invite('goodcode'),
  '11111111-1111-1111-1111-111111111111'::uuid,
  'invitacion valida: entra al hogar'
);

select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000d4", "role": "authenticated"}', true);
select throws_ok($$select public.accept_invite('GOODCODE')$$, 'P0001', 'invite_exhausted', 'invitacion sin usos falla');

-- A regular member may leave.
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000e5", "role": "authenticated"}', true);
select lives_ok(
  $$delete from public.household_members where user_id = '00000000-0000-0000-0000-0000000000e5'$$,
  'un miembro puede salir'
);

-- Deleting the whole household (cascade) is not blocked by the last-admin rule.
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-0000000000a1", "role": "authenticated"}', true);
select lives_ok(
  $$delete from public.households where id = '11111111-1111-1111-1111-111111111111'$$,
  'un admin puede borrar el hogar completo'
);

select * from finish();
rollback;
