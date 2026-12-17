# Modelo de datos y backend

Proyecto de Supabase `haycerca` (región us-east-1). El esquema vive en `supabase/migrations/`
y se aplica en orden; las pruebas de seguridad están en `supabase/tests/seguridad.sql`.

## Tablas

| Tabla               | Contenido                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| `categories`        | Categorías de negocios y de productos (`kind`) y bandera `active`, administradas por el administrador |
| `businesses`        | Negocio: nombre, categoría, dirección, lat/lng, contacto, verificación, último stock                  |
| `products`          | Catálogo cerrado, creado solo por el administrador                                                    |
| `business_products` | Qué productos vende cada negocio, con su estado y la hora en que se confirmó                          |
| `owner_profiles`    | Une una cuenta de Supabase con un negocio; rol y bandera de cuenta activa                             |
| `admins`            | Cuentas de administrador (se altera solo por SQL)                                                     |
| `stock_changes`     | Auditoría de cada cambio de stock de un dueño, con su resultado                                       |

`business_stock` es una vista pública que ya aplica la caducidad de 48 horas.

## Reglas que aplica el servidor

- Sin sesión solo se leen negocios `verificado` y su stock. Nada se escribe.
- Un dueño solo cambia stock con `apply_stock_changes`; no puede escribir en las tablas.
- La función rechaza (`cuenta_inactiva`) a cuentas desactivadas y a negocios no verificados.
- Conflictos: gana la operación con la hora de dispositivo más reciente. Si coinciden
  exactamente, se conserva la que ya estaba. La perdedora queda auditada como
  `conflicto_descartado`.
- Una hora de dispositivo en el futuro se limita a la hora del servidor.
- Reenviar una operación con el mismo `op_id` devuelve `duplicado` y no cambia nada.
- Un producto confirmado hace más de 48 horas se muestra como `sin_confirmar`. Se calcula al
  leer, sin tareas programadas.
- Las categorías de negocio y de producto no se pueden mezclar.

## Respuestas de `apply_stock_changes`

| Resultado              | Significado                                            |
| ---------------------- | ------------------------------------------------------ |
| `aplicado`             | El cambio es el más reciente y se guardó               |
| `conflicto_descartado` | Había un cambio más reciente; se auditó y no se aplicó |
| `duplicado`            | La operación ya se había recibido                      |
| `producto_no_asignado` | El negocio no vende ese producto; no se audita         |

## Panel de administración

El panel (`apps/admin`) escribe con la sesión del administrador (las políticas RLS de `admins` lo
permiten) y solo usa la clave secreta para crear cuentas de dueño y cambiar sus contraseñas. El
usuario de cada dueño se obtiene de su correo interno `usuario@duenos.haycerca.app`.

## App del dueño

La app lee con la sesión del dueño: `owner_profiles` (su perfil), `businesses` (su negocio) y
`business_products` con el producto incluido. Solo escribe llamando a `apply_stock_changes`.
Si el servidor responde `cuenta_inactiva`, la app consulta el estado para distinguir entre cuenta
desactivada y negocio sin verificar. En el teléfono guarda tres tablas SQLite (`meta`, `products`,
`outbox`); la versión del esquema local va en `PRAGMA user_version` y las migraciones están en
`apps/mobile/src/features/owner/db/migrations.ts`.

## Después de cada migración

1. Aplicar el archivo nuevo en Supabase.
2. Ejecutar `supabase/tests/seguridad.sql`: debe terminar con `PRUEBAS_OK`.
3. Regenerar `packages/shared/src/supabase/database.types.ts`.
4. Revisar los avisos de seguridad del panel de Supabase.

## Conexión desde las apps

- URL: `https://oumuyxotmdqbipipntnf.supabase.co`
- Clave publicable: en Supabase, Project Settings, API Keys. Es pública por diseño.
- Nunca poner la clave secreta (`service_role`) en la app móvil ni en el navegador; solo en el
  servidor del panel.

El cliente y los tipos se importan desde `@haycerca/shared/supabase`.
