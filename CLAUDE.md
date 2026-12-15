# PetCare

PWA para gestionar el cuidado de mascotas de un hogar (SPA sin SSR, instalable, con recordatorios push).

## Stack

- React + Vite + TypeScript (strict)
- Tailwind 4 + shadcn/ui
- vite-plugin-pwa con `injectManifest` y service worker propio en `src/sw.ts`
- TanStack Query, React Hook Form + Zod, date-fns / date-fns-tz
- Supabase: Auth, Postgres + RLS, Storage, Edge Functions, pg_cron
- Hosting: Cloudflare Pages

## Comandos

- `npm run dev` / `build` / `preview`
- `npm run lint` / `typecheck` / `test` / `format`
- `npm run icons`: genera los iconos de la PWA
- `npm run db:types`: regenera `src/lib/database.types.ts`
- `npm run db:test`: tests de BD (pgTAP)
- `npm run db:start`: levanta Supabase local

## Convenciones

- UI en español, código en inglés.
- Todo cambio de BD va por migración de Supabase CLI en `supabase/migrations/`. Nunca a mano en el dashboard.
- Nunca usar `service_role` en el frontend ni en el repo.
- RLS en TODAS las tablas. Las políticas de mascotas pasan siempre por `is_household_member` / `household_role` / `can_access_pet` / `can_edit_pet`; no consultan `household_id` directamente (preparado para v2).
- Fechas en UTC (`timestamptz`); se muestran en la zona horaria del hogar. Los campos `date` no se convierten.
- Textos de UI centralizados por feature en `strings.ts`; sin librería de i18n.
- Accesibilidad: áreas táctiles >= 44px, contraste AA, labels en todos los inputs.
- Tras cada migración, ejecutar `npm run db:types` (genera `src/lib/database.types.ts`).
- Commits pequeños, en español, formato convencional (`feat:`, `fix:`, ...).
- Trabajar por fases y detenerse a confirmar antes de pasar a la siguiente.

## Estructura

```
src/app/                       router, layout, providers
src/features/<f>/              api.ts, components/, pages/, schemas.ts
src/components/ui/             componentes shadcn
src/lib/                       utilidades, env, tipos de BD
src/sw.ts                      service worker
supabase/migrations/
supabase/functions/send-reminders/
supabase/tests/
```
