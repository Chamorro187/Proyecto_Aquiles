# Aquiles

**No hay techo. Solo récords.**

Aplicación web para medir el salto vertical, entender la técnica con análisis asistido, seguir un plan de entrenamiento y contratar sesiones con entrenadores certificados.

Next.js 15 · React 19 · TypeScript · Supabase · Stripe.

**Web en producción:** https://aquiles-eight.vercel.app (Supabase real, proyecto `aquiles`).
**Repositorio:** https://github.com/Chamorro187/Proyecto_Aquiles

Sin variables de entorno, la app arranca en modo demo y los datos viven en `.data/demo-db.json`.

---

## Qué incluye

- **Medición de salto** con vídeo o entrada manual. Marcas de despegue y aterrizaje, cálculo por tiempo de vuelo (`h = g·t²/8`), regla digital y guardado del intento.
- **Historial y progreso** con percentiles, mejores marcas, evolución mensual y comparativa entre salto parado y con carrerilla.
- **Análisis técnico** con motor local de reglas. Si hay `OPENAI_API_KEY`, el diagnóstico se reescribe con el modelo; si falla, se entrega el análisis local completo.
- **Biblioteca** de 8 lecciones y **3 planes** de 4 a 8 semanas con progreso semanal.
- **Selector de rol** jugador/entrenador en la portada (`/#empezar`), `/acceder` y `/registro`. El acceso de entrenador exige una cuenta con rol entrenador o administrador.
- **Marketplace** de entrenadores con certificación federativa, filtros, perfil público, reserva y pago.
- **Alta de entrenador con título obligatorio**: el registro de entrenador pide desde el principio un título o certificación federativa en PDF, JPG o PNG (máximo 10 MB) y los datos profesionales. El perfil se crea pendiente de verificación y el administrador revisa el archivo antes de publicarlo. Un jugador con sesión también puede solicitar el alta desde su panel de entrenador.
- **Reseñas verificadas** solo después de una sesión completada. La media del entrenador se recalcula.
- **Panel de entrenador** con agenda, ingresos, sesiones por cerrar, valoraciones y enlace al título subido.
- **Administración** de usuarios y roles, certificaciones (con visor del título subido), pedidos, reembolsos y moderación de reseñas. Incluye registro de accesos (quién entra, cuándo y con qué método), presencia en línea y ascenso a administrador.
- **Cuentas admin privadas**: no aparecen en la web pública ni en el listado de acceso; solo se ven dentro del panel de administración. El registro público crea jugadores o entrenadores, nunca administradores.
- **Checkout con métodos de pago**: `/pago/checkout` permite pagar sesiones y el pase Pro de 30 días con tarjeta, imagin, Bizum, PayPal o Apple/Google Pay en un solo flujo. Aquiles no guarda los datos de la tarjeta; el navegador recuerda el método elegido en `localStorage`. Sin claves de Stripe, el pago se simula.
- **Verificación en dos pasos** con código de 6 dígitos por correo vía Resend. En demo sin clave, el código se muestra en pantalla.
- **Inicio de sesión con Google** (OAuth 2.0) además de correo y contraseña.
- **Modo claro, oscuro y colorido**, interfaz en español e inglés y diseño adaptable.

---

## Arranque rápido

Requisitos: Node 20 o superior.

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.

Sin variables de entorno, la app arranca en **modo demo**. Los datos se guardan en `.data/demo-db.json` y no se necesita Supabase ni Stripe.

### Cuentas demo

| Rol | Correo | Contraseña |
|---|---|---|
| Jugador | `jugador@aquiles.app` | `Jugador123!` |
| Entrenador | `entrenador@aquiles.app` | `Entrenador123!` |

También existen `lucia@aquiles.app`, `hugo@aquiles.app` y `carmen@aquiles.app` con contraseña `Demo123!`.

Las cuentas con rol `admin` están en `src/lib/seed.ts` y no se muestran en la web pública. Solo se ven y se gestionan desde el panel de administración. `jugador@aquiles.app` tiene activada la verificación en dos pasos.

El botón **Reiniciar demo** del panel de administración devuelve la base al estado inicial y cierra la sesión. Para forzar un reseed manual, borra `.data/demo-db.json` y reinicia el servidor.

---

## Variables de entorno

Copia `.env.example` a `.env.local` y rellena lo que vayas a usar.

```ini
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini

RESEND_API_KEY=
RESEND_FROM=Aquiles <onboarding@resend.dev>
TWO_FACTOR_SECRET=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=

NEXT_PUBLIC_SITE_URL=http://localhost:3000
AQUILES_DEMO=0
# DEMO_CERTS_DIR=
```

- Sin `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`, se activa el modo demo.
- `AQUILES_DEMO=1` fuerza el modo demo aunque haya credenciales.
- `SUPABASE_SERVICE_ROLE_KEY` solo se usa en el servidor. No la expongas con prefijo `NEXT_PUBLIC_`.
- `STRIPE_SECRET_KEY` activa el checkout real. Sin ella, el pago se simula en `/pago/checkout`. El pase Pro cuesta 4,99 € (499 céntimos) por 30 días, fijado en `src/lib/env.ts` (`proPriceCents`); el precio del pedido se guarda en `orders.amount_cents` y se envía a Stripe como `unit_amount`, sin Price ID externo.
- `DEMO_CERTS_DIR` es opcional en modo demo: cambia la carpeta donde se guardan los títulos de entrenador (por defecto `.data/certifications`, o `/tmp/certifications` en Vercel).
- `OPENAI_API_KEY` es opcional. Sin clave, el análisis usa el motor local determinista.
- `RESEND_API_KEY` activa el envío real de códigos de verificación. Sin ella, el código se muestra en la pantalla de acceso en modo demo.
- `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` activan el botón de Google en modo real. Sin ambos, el botón no aparece. `GOOGLE_REDIRECT_URI` es opcional: si está vacío se usa `<origen de la petición>/api/auth/google/callback`; en producción conviene fijarlo a la URL pública.

---

## Supabase

### 1. Crear el proyecto

Crea un proyecto en Supabase y copia la URL, la clave anónima y la clave `service_role` a `.env.local`.

### 2. Aplicar el esquema

Con Supabase CLI:

```bash
supabase link --project-ref <project-ref>
supabase db push
```

O pega en el SQL Editor, en este orden, el contenido de `supabase/migrations/0001_init.sql`, `supabase/migrations/0002_activity.sql`, `supabase/migrations/0003_grants.sql` y `supabase/migrations/0004_certifications.sql`.

La migración `0003_grants.sql` concede permisos de tabla a `anon`, `authenticated` y `service_role`. Sin ella, las consultas fallan con `permission denied for table ...`.

La migración `0004_certifications.sql` crea el bucket privado `certifications` (PDF/JPG/PNG, 10 MB) y sus políticas de lectura, subida y borrado. La aplicación también crea el bucket automáticamente con la clave `service_role` la primera vez que se sube un título, así que el alta de entrenador funciona aunque no se haya aplicado esta migración.

Después carga el catálogo:

```bash
psql "$DATABASE_URL" -f supabase/seed.sql
```

O pega `supabase/seed.sql` en el SQL Editor.

La migración crea:

- Tablas: `profiles`, `trainers`, `jump_sessions`, `ai_analyses`, `ai_usage`, `bookings`, `reviews`, `orders`, `lessons`, `plans`, `lesson_progress`, `plan_progress`.
- Trigger `handle_new_user` para crear el perfil al registrarse.
- Trigger de media de reseñas.
- Función `consume_ai_quota()` con cuota atómica de 3 análisis al mes.
- Políticas RLS por usuario, entrenador y administrador.
- Bucket privado `jumps` con políticas por carpeta de usuario.
- Bucket privado `certifications` (`0004_certifications.sql`) para los títulos de entrenador, con lectura para el dueño o administrador y escritura en la carpeta `<userId>/`.
- Actividad y 2FA (`0002_activity.sql`): columnas `two_factor_enabled`, `last_login_at`, `last_seen_at`, `login_count` y `last_auth_method` en `profiles`, tabla `login_events` y funciones `record_login()` y `touch_presence()`.
- Permisos de tabla (`0003_grants.sql`) para los roles de Supabase.

### 3. Autenticación

En **Authentication → URL Configuration**:

- Site URL: `http://localhost:3000` en desarrollo y tu dominio en producción.
- Redirect URLs: `http://localhost:3000/auth/callback` y `https://tu-dominio/auth/callback`.

El registro pide nombre, correo y contraseña y deja elegir rol:

- **Jugador**: crea el perfil con rol `player`.
- **Entrenador**: exige además el título o certificación federativa (PDF, JPG o PNG, máximo 10 MB), federación, número de título, precio por sesión, nivel de atletas, especialidades, idiomas y presentación. La cuenta se crea con rol `trainer` y el perfil de entrenador queda pendiente de verificación; un administrador revisa el título en `/app/admin/entrenadores` antes de publicarlo. Si algo falla a mitad del alta, se deshace el usuario y el archivo subido.

### 4. Primer administrador

Registra la cuenta desde `/registro` y luego ejecuta `supabase/promote_admin.sql` cambiando el correo:

```sql
update public.profiles p
set role = 'admin'
from auth.users u
where u.id = p.id
  and u.email = 'tu-correo@dominio.com';
```

Vuelve a iniciar sesión. El panel de administración aparece en la barra lateral.

### 5. Entrenadores y títulos

Los entrenadores nuevos se dan de alta desde `/registro?rol=entrenador` (o desde el panel de entrenador de un jugador con sesión). El alta sube el título al bucket privado `certifications`, crea el perfil de entrenador pendiente de verificación y cambia el rol de la cuenta a `trainer`. El administrador abre el título desde `/app/admin/entrenadores` o `/api/certificaciones/<trainerId>` (solo administrador o dueño) y verifica el perfil.

Los perfiles sembrados por `supabase/seed.sql` no tienen `user_id`. Para vincular uno de ellos a una cuenta ya existente:

```sql
update public.trainers
set user_id = '<uuid-del-usuario>'
where id = '<id-del-entrenador>';

update public.profiles set role = 'trainer' where id = '<uuid-del-usuario>';
```

---

## Stripe y métodos de pago

1. No hace falta crear productos ni precios en Stripe: el pago Pro se fija en 4,99 € (499 céntimos) por 30 días en `src/lib/env.ts` (`proPriceCents`) y `/api/stripe/checkout` envía `price_data.unit_amount: order.amountCents` con `price_data.currency: "eur"`.
2. Añade `STRIPE_SECRET_KEY`.
3. Configura el webhook en **Developers → Webhooks**:

```text
https://tu-dominio/api/stripe/webhook
```

Eventos:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `charge.refunded`

Copia el signing secret a `STRIPE_WEBHOOK_SECRET`.

En local:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

El flujo crea un pedido en la base, redirige a `/pago/checkout` y, desde ahí, el método elegido abre Stripe Checkout con `allowed_payment_method_types` (SDK de Stripe v23, API `2026-11-18.endive`). El webhook marca el pedido y la reserva como pagados y guarda el `payment_intent`; los reembolsos desde administración usan ese `payment_intent`.

Métodos del checkout (`src/lib/payments.ts`):

| Método | Tipo enviado a Stripe | Notas |
|---|---|---|
| Tarjeta de crédito o débito | `card` | Visa, Mastercard y American Express |
| imagin | `card` | Tarjeta imagin o confirmación en la app de imagin |
| Bizum | `bizum` | Hay que activar Bizum en la cuenta de Stripe |
| PayPal | `paypal` | Hay que activar PayPal en la cuenta de Stripe |
| Apple Pay o Google Pay | `card` | Stripe Checkout muestra las carteras si el dispositivo y el navegador las admiten |

Si Stripe rechaza el método elegido porque no está activado en la cuenta, la ruta `/api/stripe/checkout` vuelve a `/pago/checkout` con el aviso correspondiente. La referencia del pedido codifica el método (`stripe_<método>_<sessionId>` en modo real, `demo_<método>_<detalle>_<order8>` en demo) sin cambiar el esquema SQL. Aquiles no recibe ni guarda los datos de la tarjeta: en modo real se introducen en Stripe Checkout y en demo el formulario es una simulación local.

---

## Verificación en dos pasos (Resend)

La cuenta demo `jugador@aquiles.app` tiene la verificación activada. El resto de cuentas puede activarla o desactivarla en **Ajustes → Seguridad → Verificación en dos pasos**.

- Tras comprobar correo y contraseña se genera un código de 6 dígitos válido 10 minutos, con un máximo de 5 intentos.
- El código se guarda hasheado en una cookie firmada; el reto vive en el servidor sin base de datos.
- Con `RESEND_API_KEY`, el código se envía por correo con `RESEND_FROM`. Sin clave, o si el envío falla en modo demo, el código aparece en la propia pantalla de verificación.
- Con el remitente de pruebas `onboarding@resend.dev`, Resend solo entrega al correo propietario de la cuenta. Para enviar a cualquier destinatario, verifica un dominio en Resend y usa un remitente de ese dominio.
- Resend rechaza los dominios públicos gratuitos (por ejemplo `aquiles.dpdns.org`): «We don't allow free public domains». Para correo a cualquier destinatario hace falta un dominio propio o un proveedor que acepte el subdominio.
- `TWO_FACTOR_SECRET` firma las cookies del reto. Si no se define, se usa `DEMO_COOKIE_SECRET` o un secreto local de desarrollo.

Pasos en Resend:

1. Crear cuenta en [resend.com](https://resend.com).
2. **API Keys → Create API Key**, copiar la clave `re_...` a `RESEND_API_KEY`.
3. Opcional: **Domains → Add Domain**, configurar los registros DNS y usar `Aquiles <hola@tudominio>` en `RESEND_FROM`.

---

## Inicio de sesión con Google

El botón **Continuar con Google** aparece en `/acceder` y `/registro` cuando están definidas `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`. En modo demo aparece siempre y crea o reutiliza la cuenta local `google.demo@aquiles.app` sin salir de la web.

### 1. Crear el cliente OAuth en Google Cloud

1. Entrar en [console.cloud.google.com](https://console.cloud.google.com) con la cuenta de Google dueña del proyecto.
2. Crear un proyecto nuevo, por ejemplo `Aquiles`, y seleccionarlo.
3. **APIs y servicios → Pantalla de consentimiento de OAuth**: tipo **Externo**, nombre de la app `Aquiles`, correo de soporte y correo del desarrollador. En **Permisos**, añadir `openid`, `email` y `profile`. Guardar.
4. Mientras la app esté en estado **Prueba**, en **Usuarios de prueba** añadir cada correo que vaya a iniciar sesión. Para abrirla a cualquier cuenta, publicar la pantalla de consentimiento.
5. **APIs y servicios → Credenciales → Crear credenciales → ID de cliente de OAuth → Aplicación web**.
6. En **Orígenes de JavaScript autorizados** añadir:
   - `http://localhost:3000`
   - `https://aquiles-eight.vercel.app`
7. En **URIs de redireccionamiento autorizados** añadir:
   - `http://localhost:3000/api/auth/google/callback`
   - `https://aquiles-eight.vercel.app/api/auth/google/callback`
8. Crear y copiar el **Client ID** y el **Client Secret** (el secreto solo se muestra al crearlo).

### 2. Habilitar el proveedor en Supabase

1. Abrir el proyecto en [supabase.com/dashboard](https://supabase.com/dashboard) → **Authentication → Providers → Google**.
2. Activar el proveedor, pegar el mismo **Client ID** y **Client Secret** y guardar.
3. El flujo usa `signInWithIdToken`; sin el proveedor Google habilitado en Supabase, el botón devuelve «No se pudo iniciar sesión con Google».

### 3. Configurar las variables

En local (`.env.local`):

```ini
GOOGLE_CLIENT_ID=<client-id>
GOOGLE_CLIENT_SECRET=<client-secret>
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
```

En Vercel, añadir las tres variables al entorno **Production** desde **Project Settings → Environment Variables** o con la CLI:

```bash
npx vercel env add GOOGLE_CLIENT_ID production
npx vercel env add GOOGLE_CLIENT_SECRET production
npx vercel env add GOOGLE_REDIRECT_URI production
npx vercel --prod
```

`GOOGLE_REDIRECT_URI` es opcional: si se deja vacío se usa `<origen de la petición>/api/auth/google/callback`. En producción conviene fijarlo a `https://aquiles-eight.vercel.app/api/auth/google/callback` para que coincida exactamente con la URI registrada en Google Cloud. Si se usa otro dominio o una URL de preview de Vercel, hay que añadir su URI de redireccionamiento en Google Cloud y en Supabase.

### 4. Cómo funciona

- `/api/auth/google` valida `next` (solo rutas internas), genera un `state` aleatorio en cookie httpOnly y redirige a Google con `openid email profile`.
- `/api/auth/google/callback` comprueba `state`, canjea el código contra `oauth2.googleapis.com/token` y valida el `id_token` (emisor, audiencia, caducidad y correo verificado mediante `tokeninfo`).
- En modo real abre sesión con `supabase.auth.signInWithIdToken({ provider: "google" })`, sincroniza nombre y avatar en `profiles` si faltan (el alta la crea el trigger `handle_new_user` con rol `player`), bloquea cuentas con `suspended`, registra el acceso con método `google` y redirige a `next`.
- Los errores vuelven a `/acceder?error=<código>` y se muestran traducidos en español e inglés.
- La verificación en dos pasos por correo de la app no se pide en accesos con Google: la sesión se crea con el `id_token` verificado de Google. Para cuentas con contraseña sigue activa igual que antes.

Sin credenciales de Google el botón queda oculto en producción. Al añadirlas y redesplegar aparece automáticamente.

---

## Análisis con IA

El motor local (`src/lib/analysis.ts`) genera el diagnóstico a partir de altura, tiempo de vuelo, modalidad, nivel, objetivo, notas e historial. Es determinista y no necesita red.

Con `OPENAI_API_KEY`, `src/lib/ai.ts` envía ese diagnóstico como base y pide al modelo un JSON con resumen, puntuación, hallazgos y tres tareas. La respuesta se valida y se recorta; si la llamada falla o el JSON no cumple, se devuelve el análisis local.

La cuota es de 3 análisis por mes natural en el plan Base. Pro elimina el límite. La función SQL `consume_ai_quota()` hace el incremento de forma atómica.

---

## Estructura

```text
src/
  app/
    app/                 Panel privado (medir, historial, progreso, planes, ajustes)
    app/admin/           Administración
    entrenadores/         Marketplace público y perfil
    pago/                Checkout con métodos, éxito y cancelación (/pago/demo redirige)
    precios/             Página pública de precios
    actions/             Server Actions (auth, trainer, saltos, reservas, admin, aprendizaje)
    api/stripe/          Checkout y webhook
    api/certificaciones/ Visor de títulos de entrenador (admin o dueño)
  components/            UI reutilizable (selector de rol, subida de título, métodos de pago)
  lib/
    data.ts              Capa de datos demo/Supabase
    demo-store.ts        Persistencia JSON del modo demo
    auth.ts              Sesión y roles
    payments.ts          Catálogo de métodos de pago y referencias
    certifications.ts    Subida, lectura y borrado de títulos de entrenador
    trainer-options.ts   Especialidades, idiomas y niveles de entrenador
    analysis.ts          Motor local de análisis
    ai.ts                Enriquecimiento opcional con OpenAI
    types.ts             Tipos del dominio
supabase/
  migrations/0001_init.sql
  migrations/0002_activity.sql
  migrations/0003_grants.sql
  migrations/0004_certifications.sql
  seed.sql
  promote_admin.sql
```

La capa `src/lib/data.ts` decide en cada función si usa el archivo demo o Supabase. Las páginas y acciones no conocen el modo.

---

## Scripts

```bash
npm run dev        # servidor de desarrollo
npm run build      # build de producción
npm run start      # servir el build
npm run typecheck  # TypeScript sin emitir
```

Generar de nuevo `supabase/seed.sql` desde el catálogo de `src/lib/seed.ts`:

```bash
node scripts/generate-seed-sql.js
```

---

## Despliegue en Vercel

El proyecto es `aquiles`, dentro del equipo `Aquiles` (cuenta `chamorrojuanpablo187-7456`), y publica en https://aquiles-eight.vercel.app. El código está en `Chamorro187/Proyecto_Aquiles`.

1. Framework: Next.js. Build: `npm run build`.
2. Variables de entorno del proyecto en Vercel (producción): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `RESEND_FROM`, `TWO_FACTOR_SECRET`, `NEXT_PUBLIC_SITE_URL=https://aquiles-eight.vercel.app` y `AQUILES_DEMO=0`. Opcionales: Stripe, OpenAI y Google.
3. `NEXT_PUBLIC_SITE_URL` debe ser la URL pública final; Supabase debe tenerla en Redirect URLs.
4. Para publicar un cambio: `npx vercel --prod` desde la carpeta del proyecto, o `git push` si el proyecto está conectado al repositorio en Vercel (Project Settings → Git).

La app usa el runtime de Node para las rutas de Stripe. El middleware refresca la sesión de Supabase en cada petición.

---

## Editar desde tu ordenador

Requisitos: Node 20+, Git y OpenCode.

```bash
git clone https://github.com/Chamorro187/Proyecto_Aquiles.git
cd Proyecto_Aquiles
npm install
```

Crea `.env.local` en la raíz con las variables de `.env.example` y los valores reales (está en `.gitignore` y no se sube al repositorio público). Para desarrollo local:

```ini
NEXT_PUBLIC_SITE_URL=http://localhost:3000
AQUILES_DEMO=0
```

Arranca y edita:

```bash
npm run dev          # http://localhost:3000
npm run typecheck    # antes de guardar cambios
```

Abre la carpeta del proyecto con OpenCode y pide los cambios. Flujo de publicación:

```bash
git add -A
git commit -m "Descripción del cambio"
git push origin main
npx vercel --prod
```

En un clon nuevo, `origin` es `https://github.com/Chamorro187/Proyecto_Aquiles.git`. En la copia local de este ordenador (`aquiles-repo`), ese mismo remoto se llama `cuenta` y `origin` apunta al repositorio original de `Dayron2701`; allí se publica con `git push cuenta main`. Las variables de producción de Vercel se gestionan con `npx vercel env ls` / `npx vercel env add`.

### Gestión desde el navegador

La administración funciona desde cualquier navegador en `/acceder` con la cuenta admin y el código de 6 dígitos que llega al correo. Desde `/app/admin` se gestionan usuarios y roles (incluido ascender a administrador), certificaciones de entrenadores, pedidos, reseñas, accesos y presencia en línea. El texto y el diseño de la web se cambian en el código (`src/app/`, `src/components/`).

---

## Modo demo: límites

- La base es un archivo JSON en `.data/demo-db.json` (o `DEMO_DB_PATH`). No está pensada para varias instancias ni para producción.
- Los vídeos no se suben: se conserva la medición y el análisis, no el archivo.
- Los títulos de entrenador en demo se guardan en `.data/certifications` (o `DEMO_CERTS_DIR`; en Vercel, `/tmp/certifications`).
- El pago se simula en `/pago/checkout`; `/pago/demo` redirige al checkout o a precios. No se cobra nada.
- Los usuarios demo tienen contraseñas conocidas. No reutilices este modo en un entorno público.
- El botón de reinicio solo aparece en modo demo.

---

## Comprobaciones

```bash
npm run typecheck
npm run build
```

El build genera las rutas públicas, el panel, el marketplace, el checkout y el webhook. Las páginas del panel son dinámicas porque leen la sesión y la base en cada petición.

---

## Documentación de producto

La especificación original del producto está en `docs/PRODUCTO.md`.
