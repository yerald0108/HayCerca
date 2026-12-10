# Deuda técnica

| Pendiente                                                                                  | Fase |
| ------------------------------------------------------------------------------------------ | ---- |
| `features/map-probe` es temporal; sustituir por el mapa real                               | 4    |
| Las tipografías del mapa se descargan de Supabase; valorar empaquetarlas en el APK         | 4    |
| Los glifos cubren solo el rango 0-255 (español); otros caracteres no se dibujan            | 4    |
| La descarga del mapa no reanuda ni muestra progreso, y no valida el contenido              | 4    |
| Jest apunta a la compilación CommonJS de lucide con una ruta a `node_modules`              | 3    |
| Sin iconos ni pantalla de arranque propios                                                 | 6    |
| Sin integración continua                                                                   | 5    |
| Los proyectos gratis de Supabase se pausan tras una semana sin uso; evitarlo en el piloto  | 6    |
| El aviso de seguridad de `apply_stock_changes` es intencional; revisar tras cada migración | 2    |
| Los tipos de la base se regeneran a mano tras cada migración                               | 2    |
| Las pruebas de seguridad se ejecutan a mano contra el proyecto real                        | 5    |
