# Manada

PWA para gestionar el cuidado de las mascotas de un hogar: fichas, recordatorios y notificaciones push. SPA en React + Vite + TypeScript con backend en Supabase, desplegada en Cloudflare Pages.

Leyenda: los pasos marcados **[MANUAL]** los debe hacer una persona en un panel externo; el resto se ejecuta desde el repo.

## Requisitos

- Node.js 22 LTS o superior
- Docker (para Supabase local)
- Supabase CLI: se usa con `npx supabase ...`, no hace falta instalarla

## Puesta en marcha local

1. `npm install`
2. Copia `.env.example` a `.env` (en Windows: `copy .env.example .env`).
3. `npx supabase start`. Al terminar imprime la `API URL` y la `anon key`: ponlas en `.env` como `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
4. `npm run db:types` para generar `src/lib/database.types.ts`.
5. `npm run dev`

## Scripts

| Script              | Descripción                                |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Servidor de desarrollo                     |
| `npm run build`     | Typecheck + build de producción en `dist/` |
| `npm run preview`   | Sirve el build localmente                  |
| `npm run lint`      | ESLint                                     |
| `npm run typecheck` | Chequeo de tipos                           |
| `npm test`          | Tests (Vitest)                             |
| `npm run format`    | Prettier                                   |
| `npm run icons`     | Genera los iconos de la PWA                |
| `npm run db:start`  | Levanta Supabase local                     |
| `npm run db:types`  | Regenera `src/lib/database.types.ts`       |
| `npm run db:test`   | Tests de BD                                |

## Estructura

```
src/app/                  router, layout, providers
src/features/<f>/         api.ts, components/, pages/, schemas.ts
src/components/ui/        componentes shadcn
src/lib/                  utilidades y tipos de BD
src/sw.ts                 service worker
supabase/migrations/      migraciones SQL
supabase/functions/       Edge Functions (send-reminders)
supabase/tests/           tests de BD
wrangler.jsonc             deploy en Cloudflare Workers (fallback SPA incluido)
```

## Crear el proyecto Supabase de producción

1. **[MANUAL]** Crea un proyecto en <https://supabase.com/dashboard> y guarda la contraseña de la BD.
2. `npx supabase login` **[MANUAL]** (abre el navegador).
3. `npx supabase link --project-ref <ref>` (el ref está en la URL del dashboard).
4. `npx supabase db push` aplica las migraciones de `supabase/migrations/`.
5. Despliega las Edge Functions si las hay: `npx supabase functions deploy send-reminders`.

Nunca edites el esquema a mano en el dashboard; todo cambio va como migración.

## Configurar SMTP propio (Brevo o Resend)

**Obligatorio en producción.** El SMTP por defecto de Supabase permite unos 2 correos por hora y solo envía a miembros del equipo del proyecto, así que los usuarios reales no recibirían el correo de confirmación.

Todo este bloque es **[MANUAL]**:

1. Elige proveedor y crea cuenta:
   - **Resend**: host `smtp.resend.com`, puerto `465`, usuario `resend`, clave = API key de Resend.
   - **Brevo**: host `smtp-relay.brevo.com`, puerto `587`, usuario y clave SMTP que da Brevo en _SMTP & API_.
2. Verifica tu dominio en el proveedor añadiendo en tu DNS los registros SPF y DKIM que te indique (sin esto el correo cae en spam). Espera a que aparezca como verificado.
3. En Supabase: Dashboard → Authentication → SMTP Settings → activa _Enable Custom SMTP_ y rellena host, puerto, usuario, clave, y el remitente (correo de un dominio verificado y nombre, por ejemplo `Manada <no-reply@tudominio.com>`).
4. Authentication → URL Configuration:
   - **Site URL**: la URL de producción (por ejemplo `https://manada.<subdominio>.workers.dev`).
   - **Redirect URLs**: añade la URL de producción y, para desarrollo, `http://localhost:5173/**`.
5. Authentication → Sign In / Providers → Email: deja activada la confirmación de correo (_Confirm email_) y fija la longitud mínima de contraseña en 8.

### Plantillas de correo en español

Las plantillas viven en `supabase/templates/` (confirmación, recuperación de contraseña, etc.) y se referencian en `supabase/config.jsonc` para local. Para producción, **[MANUAL]**: copia el asunto y el HTML de cada plantilla en Dashboard → Authentication → Email Templates (la CLI no sube las plantillas a un proyecto en la nube).

## Deploy en Cloudflare Pages

Todo **[MANUAL]**, en el dashboard de Cloudflare:

1. Workers & Pages → Create → Pages → conecta el repositorio.
2. Build command: `npm run build`
3. Build output directory: `dist`
4. Variable de entorno `NODE_VERSION` con la versión de Node (por ejemplo `22`).
5. Variables de entorno (Production y Preview):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_VAPID_PUBLIC_KEY`
6. El fallback SPA lo resuelve `wrangler.jsonc` (`not_found_handling: single-page-application`). No uses `public/_redirects`: Workers lo rechaza.
7. Tras el primer deploy, copia la URL a _Site URL_ y _Redirect URLs_ de Supabase.

Usa solo la clave `anon` en el frontend; nunca `service_role`.

## Nota para iOS

En iPhone/iPad las notificaciones push solo funcionan si la PWA está instalada en la pantalla de inicio (Safari → Compartir → _Añadir a pantalla de inicio_) y se abre desde ese icono. Requiere iOS 16.4 o superior.

## Recordatorios y notificaciones push (Fase 4)

Los recordatorios se generan en la BD (triggers) y `pg_cron` llama cada minuto a la Edge Function `send-reminders`, que envía el Web Push. El service worker (`src/sw.ts`) muestra la notificación; sus botones ("Ya se la di", "Posponer 15 min") abren `/recordatorios/:id?action=...` y la app ejecuta la operación con la sesión del usuario.

1. **[MANUAL]** Genera las claves VAPID (una sola vez, guarda la privada fuera del repo):

   ```sh
   npx web-push generate-vapid-keys
   ```

2. **[MANUAL]** Secretos de la Edge Function (usa un `CRON_SECRET` largo y aleatorio):

   ```sh
   supabase secrets set CRON_SECRET=<secreto> VAPID_PUBLIC_KEY=<publica> VAPID_PRIVATE_KEY=<privada> VAPID_SUBJECT=mailto:<tu-correo>
   ```

3. **[MANUAL]** Despliega la función (el cron la llama con `x-cron-secret`, no con JWT):

   ```sh
   supabase functions deploy send-reminders --no-verify-jwt
   ```

4. **[MANUAL]** Guarda en Vault la URL y el secreto que usa `pg_cron` (SQL Editor del proyecto; el mismo `CRON_SECRET` del paso 2):

   ```sql
   select vault.create_secret('https://<ref>.supabase.co/functions/v1/send-reminders', 'send_reminders_url');
   select vault.create_secret('<mismo CRON_SECRET>', 'send_reminders_secret');
   ```

5. **[MANUAL]** En Cloudflare Pages añade la variable de build `VITE_VAPID_PUBLIC_KEY` (la clave **pública**, Production y Preview) y vuelve a desplegar. Sin ella la app muestra "Las notificaciones no están configuradas".

6. **iOS (16.4 o superior)**: las notificaciones solo funcionan con la PWA instalada. El usuario debe abrir Manada en Safari, tocar Compartir → _Agregar a pantalla de inicio_, abrirla desde el ícono y pulsar "Activar recordatorios" (el permiso solo se puede pedir desde un botón).

Nunca subas al repo la clave VAPID privada, `CRON_SECRET` ni `service_role`.

## Backups

Supabase Free **no incluye backups propios**. El workflow `.github/workflows/db-backup.yml` hace un dump de la BD cada domingo a las 06:00 UTC (y a mano desde Actions > "DB backup" > Run workflow). Incluye esquema y datos de `public`; **no** incluye los usuarios de Auth ni los archivos de Storage. Como la lectura de la BD cuenta como actividad, también ayuda a que el proyecto Free no se pause por inactividad.

El repo es público y los artifacts los puede descargar cualquiera con cuenta de GitHub, por eso el dump se cifra con GPG (AES256) antes de subirse. Solo se publica `dump.sql.gpg` (retención de 30 días, nombre `db-backup-AAAA-MM-DD`); el texto plano se borra del runner.

### Secretos **[MANUAL]**

En GitHub: Settings > Secrets and variables > Actions > New repository secret.

- `SUPABASE_DB_URL` **[MANUAL]**: cadena de conexión Postgres. En Supabase: Project Settings > Database > Connection string. Los runners de GitHub solo tienen IPv4, así que usa la del **pooler en modo session** (puerto 5432, host `...pooler.supabase.com`, usuario `postgres.<ref>`); la conexión directa (`db.<ref>.supabase.co`) solo sirve si tu proyecto tiene IPv4 habilitado. Sustituye `[YOUR-PASSWORD]` por la contraseña de la BD.
- `BACKUP_PASSPHRASE` **[MANUAL]**: frase larga y aleatoria para cifrar. Guárdala en un gestor de contraseñas: sin ella los backups no se pueden abrir.

Si falta alguno, el workflow falla de inmediato con un error claro.

### Descargar y descifrar

1. Actions > "DB backup" > la ejecución que quieras > Artifacts > descarga `db-backup-AAAA-MM-DD` y descomprime el zip.
2. `gpg --output dump.sql --decrypt dump.sql.gpg` (pide la `BACKUP_PASSPHRASE`).

### Restaurar en una BD local para probar

El dump trae esquema y datos, así que restáuralo en un Postgres vacío (no sobre la BD de `supabase start`, que ya tiene el esquema de las migraciones):

```
docker run --rm -d --name manada-restore -e POSTGRES_PASSWORD=postgres -p 54399:5432 supabase/postgres
psql "postgresql://postgres:postgres@127.0.0.1:54399/postgres" -f dump.sql
docker rm -f manada-restore
```

Los usuarios de Auth no van en el dump: si algún error menciona `auth.users`, es esperable y no afecta a las demás tablas. Nunca restaures sobre producción sin haber probado antes el backup.
