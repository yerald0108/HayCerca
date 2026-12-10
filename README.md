# HayCerca

Encuentra qué MIPYME cercana tiene el producto que buscas. Piloto en Boyeros, La Habana.

## Estructura

| Ruta              | Contenido                                          |
| ----------------- | -------------------------------------------------- |
| `apps/mobile`     | App móvil única: usuarios y dueños (Expo, Android) |
| `apps/admin`      | Panel de administración (Next.js)                  |
| `packages/shared` | Esquemas zod, tipos y design tokens                |
| `packages/config` | Configuración de TypeScript y ESLint               |
| `docs`            | Decisiones técnicas y deuda pendiente              |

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

## Comprobaciones (raíz del proyecto)

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm format:check
```

## Builds con EAS

Desde `apps\mobile`. La primera vez, `eas init`.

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
- Prioridad del MVP: esquemas zod, sincronización offline y actualización de stock del dueño.
- Seguridad del backend: `supabase/tests/seguridad.sql`, se ejecuta contra el proyecto y no deja datos.

## Convenciones

- Archivos en `kebab-case`, componentes en `PascalCase`, hooks con prefijo `use`.
- Código organizado por feature en `src/features/<feature>`.
- TypeScript `strict`; `any` prohibido salvo excepción comentada.
- Commits con Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`), validados por husky.
- Ramas: `main` estable; trabajo en `feat/<tema>` o `fix/<tema>`.
