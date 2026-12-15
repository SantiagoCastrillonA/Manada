insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pet-files', 'pet-files', false, 5242880, array['image/webp', 'image/jpeg', 'image/png', 'application/pdf']);

-- Object paths are {pet_id}/{file}. Returns null (never raises) when the first folder is not a uuid.
create function public.pet_id_from_path(p_name text)
returns uuid
language sql
immutable
set search_path = ''
as $$
  select case
    when (storage.foldername(p_name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then ((storage.foldername(p_name))[1])::uuid
  end;
$$;

revoke execute on function public.pet_id_from_path(text) from public, anon;
grant execute on function public.pet_id_from_path(text) to authenticated;

create policy "pet_files_select" on storage.objects
  for select to authenticated
  using (bucket_id = 'pet-files' and public.can_access_pet(public.pet_id_from_path(name)));

create policy "pet_files_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'pet-files' and public.can_edit_pet(public.pet_id_from_path(name)));

create policy "pet_files_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'pet-files' and public.can_edit_pet(public.pet_id_from_path(name)))
  with check (bucket_id = 'pet-files' and public.can_edit_pet(public.pet_id_from_path(name)));

create policy "pet_files_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'pet-files' and public.can_edit_pet(public.pet_id_from_path(name)));
