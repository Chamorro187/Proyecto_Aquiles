-- ============================================================
-- Aquiles · bucket privado para los títulos de entrenador
-- Ejecutar después de 0003_grants.sql.
-- El servidor (service_role) sube y firma la lectura de los
-- archivos; estas políticas permiten a cada usuario gestionar
-- su carpeta <userId>/... y a los administradores revisar todo.
-- La aplicación también crea el bucket automáticamente si falta.
-- ============================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'certifications',
  'certifications',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists certifications_storage_read on storage.objects;
create policy certifications_storage_read on storage.objects
  for select using (
    bucket_id = 'certifications'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

drop policy if exists certifications_storage_insert on storage.objects;
create policy certifications_storage_insert on storage.objects
  for insert with check (
    bucket_id = 'certifications'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists certifications_storage_update on storage.objects;
create policy certifications_storage_update on storage.objects
  for update using (
    bucket_id = 'certifications'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

drop policy if exists certifications_storage_delete on storage.objects;
create policy certifications_storage_delete on storage.objects
  for delete using (
    bucket_id = 'certifications'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );
