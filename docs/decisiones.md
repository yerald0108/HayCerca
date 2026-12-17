# Decisiones técnicas

| Decisión                               | Motivo                                                                          |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| Una sola app móvil                     | Un solo APK que compartir y mantener; los dueños tienen un acceso propio        |
| Expo SDK 57                            | Versión anterior a la última, con soporte conocido de MapLibre v11              |
| `@maplibre/maplibre-react-native`      | Render nativo; evita el WebView en gama baja                                    |
| Development build y APK preview        | El mapa usa código nativo y no funciona en Expo Go                              |
| Next.js para el panel                  | Crear cuentas exige una clave secreta que se queda en el servidor               |
| `@supabase/ssr` con sesión en cookies  | El panel valida la sesión en el servidor (`proxy.ts` y guardia en acciones)     |
| pnpm hoisted y Turborepo               | Menos problemas de resolución con Metro                                         |
| TypeScript 6.0 y ESLint 9              | Versiones compatibles con las herramientas de Expo y Next                       |
| Solo Android en el MVP                 | Mercado objetivo                                                                |
| Sin librería de estilos                | `StyleSheet` y tokens compartidos bastan                                        |
| Glifos del mapa en Supabase            | Etiquetas sin conexión; se descargan junto al mapa (carpeta `fonts/`)           |
| Caducidad de 48 h calculada al leer    | Sin tareas programadas que puedan fallar; la app aplica la misma regla          |
| Dueños escriben solo por una función   | La auditoría y la regla del último cambio no se pueden saltar                   |
| Funciones auxiliares en `private`      | No quedan expuestas en la API pública                                           |
| Cliente en `@haycerca/shared/supabase` | La app no carga el cliente de Supabase donde no lo necesita                     |
| SQLite local y cola de cambios         | El dueño trabaja sin conexión; cada cambio espera en el teléfono hasta enviarse |
| Un solo cambio pendiente por producto  | Si cambia varias veces sin red solo importa el último; la cola no crece sin fin |
| Navegación por estado (zustand)        | Hay tres pantallas; evita sumar una librería de navegación y más código nativo  |
| Sesión del dueño en almacén cifrado    | `expo-secure-store` (por trozos, por el límite de tamaño) guarda la sesión      |
| Marca de sesión local                  | La app abre directo sin internet; el primer envío revela una sesión vencida     |
| Tiempo máximo de 20 s por petición     | Con mala señal una petición no se queda colgada                                 |

## Decisiones de producto para fases siguientes

- La caducidad de 48 horas se aplica a cada producto.
- La app abre en el mapa sin login. El dueño entra desde "Soy dueño de un negocio".
- El dueño entra con usuario y contraseña; una cuenta por negocio, creada solo por el administrador.
- Con la sesión iniciada, la app abre en la pantalla de stock, también sin conexión.
- Registro público desactivado en Supabase; RLS limita a cada dueño a su negocio.
- Guardar la hora del dispositivo y la del servidor, y corregir fechas futuras.
- El dueño entra con un usuario; internamente es un correo `usuario@duenos.haycerca.app` que nunca recibe mensajes.
- El catálogo inicial tiene 7 productos sin presentación; el administrador las define en el panel.
- Panel: nada se borra. Los negocios se suspenden; productos y categorías se desactivan.
- Panel: un negocio solo se puede verificar si tiene categoría, coordenadas, al menos un producto y una cuenta de dueño activa. La regla vive en las acciones del servidor del panel, no en la base.
- Panel: las coordenadas se pegan como "lat, lng"; fuera del recuadro de Boyeros solo se avisa.
- Panel: semáforo de frescura por negocio según su última confirmación: verde hasta 24 h, amarillo entre 24 y 48 h, rojo desde 48 h o si nunca confirmó. Siempre con icono y texto además del color.
- Panel: el administrador elige el usuario del dueño; la contraseña se genera legible (12 caracteres, sin 0 O 1 l I), se muestra una sola vez y no se obliga a cambiarla.
- Panel: la clave secreta solo se usa en el servidor (`lib/supabase/service.ts`) para crear cuentas y cambiar contraseñas; si crear el perfil falla, la cuenta recién creada se borra.
- Un negocio solo acepta cambios de su dueño mientras esté verificado y su cuenta activa.
- App del dueño: dos botones por producto, "Hay" y "Agotado". "Sin confirmar" solo lo pone el sistema (producto nuevo o pasadas 48 h).
- App del dueño: "Todo sigue igual" renueva la confirmación de los productos que ya tienen estado (no toca los "sin confirmar") y pide confirmación antes de actuar.
- App del dueño: el rol empleado tiene los mismos permisos que dueño.
- App del dueño: con la cuenta inactiva o el negocio sin verificar, los cambios quedan guardados en el teléfono sin enviarse, con un aviso claro, y se reintentan después.
- App del dueño: sincronización automática (al abrir, al volver la conexión, al volver a la app, tras cada cambio y cada minuto mientras haya pendientes) más el botón "Sincronizar ahora".
- App del dueño: la contraseña no se cambia desde la app; el administrador genera una nueva en el panel.
- App del dueño: cerrar sesión con cambios sin enviar pide confirmación y los descarta. Si la sesión vence, los cambios se conservan y se envían al volver a entrar con la misma cuenta; con otra cuenta se borran.
- App: si hay sesión guardada, la app abre en la pantalla del dueño; "Volver al mapa" lleva al inicio.
- La hora de cada cambio es la del teléfono. Un reloj mal puesto puede hacer que el servidor descarte un cambio por ser más viejo que otro (el servidor corrige solo las horas futuras).
