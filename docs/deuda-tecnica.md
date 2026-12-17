# Deuda técnica

| Pendiente                                                                                    | Fase |
| -------------------------------------------------------------------------------------------- | ---- |
| `features/map-probe` es temporal; sustituir por el mapa real                                 | 4    |
| Las tipografías del mapa se descargan de Supabase; valorar empaquetarlas en el APK           | 4    |
| Los glifos cubren solo el rango 0-255 (español); otros caracteres no se dibujan              | 4    |
| La descarga del mapa no reanuda ni muestra progreso, y no valida el contenido                | 4    |
| Jest apunta a la compilación CommonJS de lucide con una ruta a `node_modules`                | 3    |
| Sin iconos ni pantalla de arranque propios                                                   | 6    |
| Sin integración continua                                                                     | 5    |
| Los proyectos gratis de Supabase se pausan tras una semana sin uso; evitarlo en el piloto    | 6    |
| El aviso de seguridad de `apply_stock_changes` es intencional; revisar tras cada migración   | 2    |
| Los tipos de la base se regeneran a mano tras cada migración                                 | 2    |
| El panel corre solo en local; falta desplegarlo (y definir cómo se protege el acceso)        | 6    |
| Las cuentas de dueño no se pueden borrar desde el panel, solo desactivar                     | 6    |
| El panel no avisa si la contraseña de un dueño se perdió; hay que generar una nueva          | 6    |
| Al quitar un producto de un negocio se pierde su estado actual (no queda en `stock_changes`) | 6    |
| Las pruebas del panel usan un Supabase simulado; el flujo real se prueba a mano              | 5    |
| Las pruebas de seguridad se ejecutan a mano contra el proyecto real                          | 5    |
| Fase 2: sin comprobar a mano Negocios, Dueños, verificación, Frescura y Auditoría del panel  | 3    |
| La hora de cada cambio es la del teléfono; un reloj mal puesto puede descartar cambios       | 5    |
| Sin notificación al dueño cuando sus productos van a vencer                                  | 6    |
| La app del dueño no reanuda ni reintenta con espera creciente; reintenta cada 60 segundos    | 5    |
| Los cambios pendientes se pierden al cerrar sesión (se avisa antes)                          | 5    |
| La navegación por estado no guarda historial; valorar una librería si crecen las pantallas   | 4    |
| La app del dueño no se ha probado en un teléfono real con mala señal                         | 3    |
