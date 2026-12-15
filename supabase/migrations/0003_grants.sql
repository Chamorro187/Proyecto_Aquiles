-- ============================================================
-- Aquiles · permisos de tabla para los roles de Supabase
-- Ejecutar después de 0002_activity.sql.
-- Las políticas RLS de 0001/0002 limitan las filas; estos GRANT
-- dan a anon/authenticated/service_role el privilegio de tabla
-- que Supabase aplica por defecto en proyectos nuevos.
-- ============================================================

grant usage on schema public to anon, authenticated, service_role;

-- Lectura pública (siempre filtrada por RLS: catálogo, reseñas publicadas, etc.)
grant select on all tables in schema public to anon;

-- Usuarios con sesión: acceso completo a tablas, RLS decide las filas.
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Servidor (server actions, RPC de actividad): acceso total.
grant all privileges on all tables in schema public to service_role;

-- Secuencias (por si alguna tabla usa serial/identity en el futuro).
grant usage, select on all sequences in schema public to anon, authenticated, service_role;
grant all privileges on all sequences in schema public to service_role;

-- Permisos por defecto para tablas/secuencias que se creen más adelante.
alter default privileges in schema public grant select on tables to anon;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant all privileges on tables to service_role;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated, service_role;

-- Aseguramos la ejecución de las funciones que usan las políticas RLS.
grant execute on function public.is_admin() to anon, authenticated, service_role;
grant execute on function public.consume_ai_quota() to authenticated, service_role;
