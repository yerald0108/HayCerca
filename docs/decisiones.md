# Decisiones técnicas

| Decisión                          | Motivo                                                                         |
| --------------------------------- | ------------------------------------------------------------------------------ |
| Dos apps móviles                  | La del usuario no tiene login y es ligera; la del dueño requiere autenticación |
| Expo SDK 57                       | Versión anterior a la última, con soporte conocido de MapLibre v11             |
| `@maplibre/maplibre-react-native` | Render nativo; evita el WebView en gama baja                                   |
| Development build y APK preview   | El mapa usa código nativo y no funciona en Expo Go                             |
| Next.js para el panel             | Crear cuentas exige una clave secreta que se queda en el servidor              |
| pnpm hoisted y Turborepo          | Menos problemas de resolución con Metro                                        |
| TypeScript 6.0 y ESLint 9         | Versiones compatibles con las herramientas de Expo y Next                      |
| Solo Android en el MVP            | Mercado objetivo                                                               |
| Sin librería de estilos           | `StyleSheet` y tokens compartidos bastan                                       |

## Decisiones de producto para fases siguientes

- La caducidad de 48 horas se aplica a cada producto.
- El dueño entra con usuario y contraseña; una cuenta por negocio.
- Guardar la hora del dispositivo y la del servidor, y corregir fechas futuras.
