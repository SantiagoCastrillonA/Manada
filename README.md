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

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Typecheck + build de producción en `dist/` |
| `npm run preview` | Sirve el build localmente |
| `npm run lint` | ESLint |
| `npm run typecheck` | Chequeo de tipos |
| `npm test` | Tests (Vitest) |
| `npm run format` | Prettier |
| `npm run icons` | Genera los iconos de la PWA |
| `npm run db:start` | Levanta Supabase local |
| `npm run db:types` | Regenera `src/lib/database.types.ts` |
| `npm run db:test` | Tests de BD |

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
   - **Brevo**: host `smtp-relay.brevo.com`, puerto `587`, usuario y clave SMTP que da Brevo en *SMTP & API*.
2. Verifica tu dominio en el proveedor añadiendo en tu DNS los registros SPF y DKIM que te indique (sin esto el correo cae en spam). Espera a que aparezca como verificado.
3. En Supabase: Dashboard → Authentication → SMTP Settings → activa *Enable Custom SMTP* y rellena host, puerto, usuario, clave, y el remitente (correo de un dominio verificado y nombre, por ejemplo `Manada <no-reply@tudominio.com>`).
4. Authentication → URL Configuration:
   - **Site URL**: la URL de producción (por ejemplo `https://manada.<subdominio>.workers.dev`).
   - **Redirect URLs**: añade la URL de producción y, para desarrollo, `http://localhost:5173/**`.
5. Authentication → Sign In / Providers → Email: deja activada la confirmación de correo (*Confirm email*) y fija la longitud mínima de contraseña en 8.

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
7. Tras el primer deploy, copia la URL a *Site URL* y *Redirect URLs* de Supabase.

Usa solo la clave `anon` en el frontend; nunca `service_role`.

## Nota para iOS

En iPhone/iPad las notificaciones push solo funcionan si la PWA está instalada en la pantalla de inicio (Safari → Compartir → *Añadir a pantalla de inicio*) y se abre desde ese icono. Requiere iOS 16.4 o superior.
