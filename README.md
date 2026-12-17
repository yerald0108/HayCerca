# HayCerca

Encuentra qué MIPYME cercana tiene el producto que buscas. Piloto en Boyeros, La Habana.

## Estructura

| Ruta              | Contenido                                          |
| ----------------- | -------------------------------------------------- |
| `apps/mobile`     | App móvil única: usuarios y dueños (Expo, Android) |
| `apps/admin`      | Panel de administración (Next.js)                  |
| `packages/shared` | Esquemas zod, tipos y design tokens                |
| `packages/config` | Configuración de TypeScript y ESLint               |
| `supabase`        | Migraciones SQL y pruebas de seguridad             |
| `docs`            | Decisiones, modelo de datos y deuda pendiente      |

## Requisitos

- Node LTS (22.13 o superior), pnpm 10.34.9 y Git.
- Cuenta de Expo para EAS Build.

## Instalación (PowerShell, raíz del proyecto)

```powershell
npm install -g pnpm@10.34.9 eas-cli
pnpm install
```

## Uso diario (raíz del proyecto)

```powershell
pnpm --filter @haycerca/admin dev     # panel en http://localhost:3000
pnpm --filter @haycerca/mobile start    # Metro, requiere el development build instalado
```

La app no funciona en Expo Go.

## App móvil: dueño de negocio

Desde la pantalla de inicio, "Soy dueño de un negocio" abre la entrada con usuario y contraseña (la
cuenta la crea el administrador en el panel). La primera vez hace falta internet; después la app abre
directo y el dueño puede marcar "Hay" o "Agotado" sin conexión. Los cambios se guardan en el teléfono
(SQLite) y se envían solos cuando hay red, o con "Sincronizar ahora".

Para desarrollo local con Metro, crea `apps\mobile\.env` a partir de `.env.example` (solo URL y clave
publicable). Las compilaciones de EAS las toman de `eas.json`. La clave secreta nunca va en la app.

## Panel de administración

Primera vez (desde la raíz del proyecto, PowerShell):

```powershell
Copy-Item apps\admin\.env.example apps\admin\.env.local
```

Completa `apps\admin\.env.local` con la URL, la clave publicable y la clave secreta de Supabase
(Project Settings, API Keys). Ese archivo está ignorado por Git y la clave secreta solo la lee el
servidor del panel; nunca va en la app móvil ni en el navegador. Después `pnpm --filter @haycerca/admin dev`
y abrir http://localhost:3000.

Pantallas: Frescura (inicio), Negocios, Dueños, Catálogo y Auditoría. Solo entran cuentas que estén en
la tabla `admins`.

## Comprobaciones (raíz del proyecto)

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm format:check
```

## Builds con EAS

Desde `apps\mobile`. La primera vez, `eas init`. Cada vez que cambian las dependencias nativas
(por ejemplo, SQLite o SecureStore) hace falta un build nuevo.

```powershell
eas build --platform android --profile preview       # APK autónomo para probar sin PC
eas build --platform android --profile development   # APK para desarrollar con Metro
```

## Backend

El esquema, las reglas y los pasos tras cada migración están en `docs/modelo-de-datos.md`.
El cliente de Supabase y los tipos se importan desde `@haycerca/shared/supabase`.

## Pruebas

- Vitest: `packages/shared` y `apps/admin`.
- Jest con Testing Library: `apps/mobile`.
- Seguridad del backend: `supabase/tests/seguridad.sql`, se ejecuta contra el proyecto y no deja datos.
- Prioridad del MVP: esquemas zod, sincronización offline y actualización de stock del dueño.

## Convenciones

- Archivos en `kebab-case`, componentes en `PascalCase`, hooks con prefijo `use`.
- Código organizado por feature en `src/features/<feature>`.
- TypeScript `strict`; `any` prohibido salvo excepción comentada.
- Commits con Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`), validados por husky.
- Ramas: `main` estable; trabajo en `feat/<tema>` o `fix/<tema>`.
