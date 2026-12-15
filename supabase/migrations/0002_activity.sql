-- ============================================================
-- Aquiles · accesos, presencia y verificación en dos pasos
-- Ejecutar después de 0001_init.sql.
-- ============================================================

alter table public.profiles
  add column if not exists two_factor_enabled boolean not null default false,
  add column if not exists last_login_at timestamptz,
  add column if not exists last_seen_at timestamptz,
  add column if not exists login_count integer not null default 0,
  add column if not exists last_auth_method text;

alter table public.profiles
  drop constraint if exists profiles_last_auth_method_check;

alter table public.profiles
  add constraint profiles_last_auth_method_check
  check (
    last_auth_method is null
    or last_auth_method in ('password', 'demo', 'google', 'registro')
  );

create index if not exists profiles_last_seen_idx on public.profiles (last_seen_at desc);

-- ------------------------------------------------------------
-- Registro de accesos
-- ------------------------------------------------------------

create table if not exists public.login_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  email text not null default '',
  full_name text not null default '',
  method text not null check (method in ('password', 'demo', 'google', 'registro')),
  at timestamptz not null default now()
);

create index if not exists login_events_at_idx on public.login_events (at desc);

alter table public.login_events enable row level security;

drop policy if exists login_events_admin_read on public.login_events;
create policy login_events_admin_read on public.login_events
  for select using (public.is_admin());

-- ------------------------------------------------------------
-- Registro atómico de un acceso correcto (solo servidor)
-- ------------------------------------------------------------

create or replace function public.record_login(p_user uuid, p_method text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
  v_name text;
  v_at timestamptz := now();
begin
  if p_method not in ('password', 'demo', 'google', 'registro') then
    raise exception 'Método de acceso no válido';
  end if;

  update public.profiles
  set
    last_login_at = v_at,
    last_seen_at = v_at,
    last_auth_method = p_method,
    login_count = coalesce(login_count, 0) + 1
  where id = p_user
  returning email, full_name into v_email, v_name;

  if not found then
    return;
  end if;

  insert into public.login_events (user_id, email, full_name, method, at)
  values (p_user, coalesce(v_email, ''), coalesce(v_name, 'Atleta'), p_method, v_at);

  delete from public.login_events
  where id in (
    select id
    from public.login_events
    order by at desc, id desc
    offset 300
  );
end;
$$;

revoke all on function public.record_login(uuid, text) from public;
revoke all on function public.record_login(uuid, text) from anon;
revoke all on function public.record_login(uuid, text) from authenticated;
grant execute on function public.record_login(uuid, text) to service_role;

-- ------------------------------------------------------------
-- Presencia (solo servidor)
-- ------------------------------------------------------------

create or replace function public.touch_presence(p_user uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.profiles
  set last_seen_at = now()
  where id = p_user;
$$;

revoke all on function public.touch_presence(uuid) from public;
revoke all on function public.touch_presence(uuid) from anon;
revoke all on function public.touch_presence(uuid) from authenticated;
grant execute on function public.touch_presence(uuid) to service_role;
