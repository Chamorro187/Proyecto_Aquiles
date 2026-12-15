-- ============================================================
-- Aquiles · ascender una cuenta a administrador
-- Cambia el correo antes de ejecutar.
-- ============================================================

update public.profiles p
set role = 'admin'
from auth.users u
where u.id = p.id
  and u.email = 'tu-correo@dominio.com';

-- Comprueba el resultado:
select id, email, full_name, role
from public.profiles
where role = 'admin';
