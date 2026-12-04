# HayCerca

Encuentra qué MIPYME cercana tiene el producto que buscas. Piloto en Boyeros, La Habana.

## Estructura

| Ruta              | Contenido                               |
| ----------------- | --------------------------------------- |
| `apps/user`       | App del usuario final (Expo, Android)   |
| `apps/owner`      | App del dueño de MIPYME (Expo, Android) |
| `apps/admin`      | Panel de administración (Next.js)       |
| `packages/shared` | Esquemas zod, tipos y design tokens     |
| `packages/config` | Configuración de TypeScript y ESLint    |
| `docs`            | Decisiones técnicas y deuda pendiente   |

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
pnpm --filter @haycerca/user start    # Metro, requiere el development build instalado
pnpm --filter @haycerca/owner start
```

Las apps no funcionan en Expo Go.

## Comprobaciones (raíz del proyecto)

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm format:check
```

## Builds con EAS

Desde `apps\user` o `apps\owner`. La primera vez, `eas init`.

```powershell
eas build --platform android --profile preview       # APK autónomo para probar sin PC
eas build --platform android --profile development   # APK para desarrollar con Metro
```

## Pruebas

- Vitest: `packages/shared` y `apps/admin`.
- Jest con Testing Library: `apps/user` y `apps/owner`.
- Prioridad del MVP: esquemas zod, sincronización offline y actualización de stock del dueño.

## Convenciones

- Archivos en `kebab-case`, componentes en `PascalCase`, hooks con prefijo `use`.
- Código organizado por feature en `src/features/<feature>`.
- TypeScript `strict`; `any` prohibido salvo excepción comentada.
- Commits con Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`), validados por husky.
- Ramas: `main` estable; trabajo en `feat/<tema>` o `fix/<tema>`.
