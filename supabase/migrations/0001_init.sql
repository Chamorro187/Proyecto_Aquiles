-- ============================================================
-- Aquiles · esquema inicial
-- Ejecutar en Supabase SQL Editor o con `supabase db push`.
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- Perfiles y roles
-- ------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null,
  role text not null default 'player' check (role in ('player', 'trainer', 'admin')),
  avatar_url text,
  height_cm numeric(5, 1) check (height_cm is null or height_cm between 100 and 250),
  level text not null default 'Principiante'
    check (level in ('Principiante', 'Intermedio', 'Avanzado')),
  goal text,
  pro_until timestamptz,
  suspended boolean not null default false,
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'Datos públicos y rol de cada cuenta. Se crea con el trigger handle_new_user.';

-- ------------------------------------------------------------
-- Entrenadores
-- ------------------------------------------------------------

create table if not exists public.trainers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references public.profiles (id) on delete set null,
  display_name text not null,
  federation text not null,
  certification_id text not null,
  verified boolean not null default false,
  specialties text[] not null default '{}',
  languages text[] not null default '{}',
  level text not null default 'Todos'
    check (level in ('Principiante', 'Intermedio', 'Avanzado', 'Todos')),
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'EUR',
  bio text not null default '',
  availability text[] not null default '{}',
  rating numeric(3, 2) not null default 0 check (rating between 0 and 5),
  rating_count integer not null default 0 check (rating_count >= 0),
  sessions_count integer not null default 0 check (sessions_count >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists trainers_public_idx on public.trainers (verified, active, rating desc);

-- ------------------------------------------------------------
-- Saltos y análisis
-- ------------------------------------------------------------

create table if not exists public.jump_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  modality text not null check (modality in ('standing', 'approach')),
  height_cm numeric(5, 1) not null check (height_cm between 5 and 250),
  flight_time_ms integer check (flight_time_ms is null or flight_time_ms between 80 and 3000),
  source text not null check (source in ('video', 'manual')),
  video_path text,
  notes text check (notes is null or char_length(notes) <= 600),
  measured_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists jump_sessions_user_idx
  on public.jump_sessions (user_id, measured_at desc);

create table if not exists public.ai_analyses (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references public.jump_sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'lista' check (status in ('pendiente', 'lista', 'error')),
  score integer not null default 0 check (score between 0 and 100),
  summary text not null default '',
  findings jsonb not null default '[]'::jsonb,
  recommendations jsonb not null default '[]'::jsonb,
  "references" jsonb not null default '[]'::jsonb,
  engine text not null default 'Aquiles local',
  created_at timestamptz not null default now()
);

create index if not exists ai_analyses_user_idx on public.ai_analyses (user_id, created_at desc);

create table if not exists public.ai_usage (
  user_id uuid not null references public.profiles (id) on delete cascade,
  month_key text not null,
  used integer not null default 0 check (used >= 0),
  primary key (user_id, month_key)
);

-- ------------------------------------------------------------
-- Reservas, reseñas y pedidos
-- ------------------------------------------------------------

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles (id) on delete cascade,
  trainer_id uuid not null references public.trainers (id) on delete restrict,
  player_name text,
  trainer_name text,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'completed', 'cancelled', 'refunded')),
  amount_cents integer not null check (amount_cents >= 0),
  currency text not null default 'EUR',
  scheduled_at timestamptz not null,
  player_notes text check (player_notes is null or char_length(player_notes) <= 600),
  stripe_session_id text,
  created_at timestamptz not null default now()
);

create index if not exists bookings_player_idx on public.bookings (player_id, scheduled_at desc);
create index if not exists bookings_trainer_idx on public.bookings (trainer_id, scheduled_at desc);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  player_id uuid not null references public.profiles (id) on delete cascade,
  player_name text not null,
  trainer_id uuid not null references public.trainers (id) on delete cascade,
  rating integer not null check (rating between 0 and 5),
  comment text not null check (char_length(comment) between 12 and 800),
  status text not null default 'pending' check (status in ('published', 'pending', 'hidden')),
  created_at timestamptz not null default now()
);

create index if not exists reviews_trainer_idx on public.reviews (trainer_id, status);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  user_name text,
  kind text not null check (kind in ('booking', 'pro')),
  booking_id uuid references public.bookings (id) on delete set null,
  amount_cents integer not null check (amount_cents >= 0),
  currency text not null default 'EUR',
  status text not null default 'pending' check (status in ('pending', 'paid', 'refunded')),
  stripe_session_id text,
  stripe_payment_intent text,
  created_at timestamptz not null default now()
);

create index if not exists orders_user_idx on public.orders (user_id, created_at desc);

-- ------------------------------------------------------------
-- Biblioteca y planes
-- ------------------------------------------------------------

create table if not exists public.lessons (
  slug text primary key,
  title text not null,
  level text not null check (level in ('Principiante', 'Intermedio', 'Avanzado')),
  category text not null check (category in ('Técnica', 'Potencia', 'Fuerza', 'Salud')),
  minutes integer not null default 8 check (minutes > 0),
  summary text not null default '',
  content jsonb not null default '[]'::jsonb,
  drills jsonb not null default '[]'::jsonb,
  published boolean not null default true,
  position integer not null default 0
);

create table if not exists public.plans (
  slug text primary key,
  title text not null,
  weeks integer not null check (weeks between 1 and 52),
  level text not null check (level in ('Principiante', 'Intermedio', 'Avanzado')),
  goal text not null default '',
  summary text not null default '',
  weeks_data jsonb not null default '[]'::jsonb,
  published boolean not null default true
);

create table if not exists public.lesson_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_slug text not null references public.lessons (slug) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_slug)
);

create table if not exists public.plan_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_slug text not null references public.plans (slug) on delete cascade,
  week integer not null check (week > 0),
  completed_at timestamptz not null default now(),
  primary key (user_id, plan_slug, week)
);

-- ------------------------------------------------------------
-- Funciones
-- ------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and suspended = false
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      split_part(coalesce(new.email, 'atleta'), '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Un usuario no puede ascenderse a admin ni regalarse Pro desde el cliente.
create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() = old.id and not public.is_admin() then
    if new.role is distinct from old.role
      or new.pro_until is distinct from old.pro_until
      or new.suspended is distinct from old.suspended
      or new.email is distinct from old.email then
      raise exception 'Campos protegidos del perfil';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists guard_profile_update on public.profiles;
create trigger guard_profile_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- Mantiene la media pública del entrenador cuando cambia una reseña.
create or replace function public.sync_trainer_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target uuid;
begin
  target := coalesce(new.trainer_id, old.trainer_id);
  update public.trainers t
  set
    rating = coalesce((
      select round(avg(r.rating)::numeric, 1)
      from public.reviews r
      where r.trainer_id = target and r.status = 'published'
    ), 0),
    rating_count = (
      select count(*)
      from public.reviews r
      where r.trainer_id = target and r.status = 'published'
    )
  where t.id = target;
  return null;
end;
$$;

drop trigger if exists sync_trainer_rating on public.reviews;
create trigger sync_trainer_rating
  after insert or update or delete on public.reviews
  for each row execute function public.sync_trainer_rating();

-- Cuota atómica de análisis: 3 al mes en Base, sin límite práctico en Pro.
create or replace function public.consume_ai_quota()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  pro boolean := false;
  used_now integer := 0;
  max_limit integer := 3;
begin
  if uid is null then
    raise exception 'No autenticado';
  end if;

  select (pro_until is not null and pro_until > now())
  into pro
  from public.profiles
  where id = uid;

  max_limit := case when pro then 9999 else 3 end;

  insert into public.ai_usage (user_id, month_key, used)
  values (uid, to_char(now() at time zone 'utc', 'YYYY-MM'), 1)
  on conflict (user_id, month_key)
  do update set used = ai_usage.used + 1
  returning used into used_now;

  if not pro and used_now > 3 then
    update public.ai_usage
    set used = 3
    where user_id = uid and month_key = to_char(now() at time zone 'utc', 'YYYY-MM');

    return jsonb_build_object(
      'allowed', false,
      'used', 3,
      'limit', 3,
      'remaining', 0,
      'pro', false
    );
  end if;

  return jsonb_build_object(
    'allowed', true,
    'used', used_now,
    'limit', max_limit,
    'remaining', greatest(0, max_limit - used_now),
    'pro', pro
  );
end;
$$;

revoke all on function public.consume_ai_quota() from public;
grant execute on function public.consume_ai_quota() to authenticated;

-- ------------------------------------------------------------
-- RLS
-- ------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.trainers enable row level security;
alter table public.jump_sessions enable row level security;
alter table public.ai_analyses enable row level security;
alter table public.ai_usage enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;
alter table public.orders enable row level security;
alter table public.lessons enable row level security;
alter table public.plans enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.plan_progress enable row level security;

-- Perfiles
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- Entrenadores
drop policy if exists trainers_public_read on public.trainers;
create policy trainers_public_read on public.trainers
  for select using (
    (verified and active) or user_id = auth.uid() or public.is_admin()
  );

-- Saltos
drop policy if exists jumps_select_own on public.jump_sessions;
create policy jumps_select_own on public.jump_sessions
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists jumps_insert_own on public.jump_sessions;
create policy jumps_insert_own on public.jump_sessions
  for insert with check (user_id = auth.uid());

drop policy if exists jumps_delete_own on public.jump_sessions;
create policy jumps_delete_own on public.jump_sessions
  for delete using (user_id = auth.uid() or public.is_admin());

-- Análisis
drop policy if exists analyses_select_own on public.ai_analyses;
create policy analyses_select_own on public.ai_analyses
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists analyses_insert_own on public.ai_analyses;
create policy analyses_insert_own on public.ai_analyses
  for insert with check (user_id = auth.uid());

drop policy if exists analyses_update_own on public.ai_analyses;
create policy analyses_update_own on public.ai_analyses
  for update using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Cuota (la escritura pasa por consume_ai_quota, security definer)
drop policy if exists ai_usage_select_own on public.ai_usage;
create policy ai_usage_select_own on public.ai_usage
  for select using (user_id = auth.uid() or public.is_admin());

-- Reservas
drop policy if exists bookings_select_own on public.bookings;
create policy bookings_select_own on public.bookings
  for select using (
    player_id = auth.uid()
    or trainer_id in (select id from public.trainers where user_id = auth.uid())
    or public.is_admin()
  );

drop policy if exists bookings_insert_player on public.bookings;
create policy bookings_insert_player on public.bookings
  for insert with check (
    player_id = auth.uid()
    and scheduled_at > now()
    and amount_cents = (
      select price_cents from public.trainers
      where id = trainer_id and verified and active
    )
  );

drop policy if exists bookings_update_trainer on public.bookings;
create policy bookings_update_trainer on public.bookings
  for update using (
    trainer_id in (select id from public.trainers where user_id = auth.uid())
    or public.is_admin()
  )
  with check (
    trainer_id in (select id from public.trainers where user_id = auth.uid())
    or public.is_admin()
  );

-- Reseñas
drop policy if exists reviews_select_public on public.reviews;
create policy reviews_select_public on public.reviews
  for select using (
    status = 'published'
    or player_id = auth.uid()
    or trainer_id in (select id from public.trainers where user_id = auth.uid())
    or public.is_admin()
  );

drop policy if exists reviews_insert_player on public.reviews;
create policy reviews_insert_player on public.reviews
  for insert with check (
    player_id = auth.uid()
    and exists (
      select 1 from public.bookings b
      where b.id = booking_id
        and b.player_id = auth.uid()
        and b.status = 'completed'
    )
  );

-- Pedidos
drop policy if exists orders_select_own on public.orders;
create policy orders_select_own on public.orders
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists orders_insert_own on public.orders;
-- Los pedidos se crean solo desde el servidor con service_role.
-- Sin política de INSERT, el cliente no puede fijar importes.

-- Catálogo
drop policy if exists lessons_public_read on public.lessons;
create policy lessons_public_read on public.lessons
  for select using (published or public.is_admin());

drop policy if exists plans_public_read on public.plans;
create policy plans_public_read on public.plans
  for select using (published or public.is_admin());

-- Progreso
drop policy if exists lesson_progress_own on public.lesson_progress;
create policy lesson_progress_own on public.lesson_progress
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid());

drop policy if exists plan_progress_own on public.plan_progress;
create policy plan_progress_own on public.plan_progress
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid());

-- ------------------------------------------------------------
-- Storage: vídeos de salto
-- ------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'jumps',
  'jumps',
  false,
  83886080,
  array['video/mp4', 'video/webm', 'video/quicktime', 'video/x-m4v']
)
on conflict (id) do nothing;

drop policy if exists jumps_storage_read on storage.objects;
create policy jumps_storage_read on storage.objects
  for select using (
    bucket_id = 'jumps'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists jumps_storage_insert on storage.objects;
create policy jumps_storage_insert on storage.objects
  for insert with check (
    bucket_id = 'jumps'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists jumps_storage_delete on storage.objects;
create policy jumps_storage_delete on storage.objects
  for delete using (
    bucket_id = 'jumps'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
