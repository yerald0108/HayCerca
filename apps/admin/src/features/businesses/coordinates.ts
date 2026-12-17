/** Recuadro del mapa descargado de Boyeros: [oeste, sur, este, norte]. */
export const BOYEROS_BBOX = [-82.48, 22.92, -82.33, 23.07] as const;

export type ParsedCoordinates = { latitude: number; longitude: number };

/**
 * Lee coordenadas pegadas como "23.0123, -82.4012" (lo que copia Google Maps).
 * Devuelve null si no son dos números válidos de latitud y longitud.
 */
export function parseCoordinates(text: string): ParsedCoordinates | null {
  const parts = text
    .trim()
    .split(/[,;\s]+/)
    .filter((part) => part !== '');
  if (parts.length !== 2) return null;
  const [latitude, longitude] = parts.map((part) =>
    /^-?\d+(\.\d+)?$/.test(part) ? Number(part) : NaN,
  );
  if (latitude === undefined || longitude === undefined) return null;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return { latitude, longitude };
}

export function isInsideBoyeros({ latitude, longitude }: ParsedCoordinates): boolean {
  const [west, south, east, north] = BOYEROS_BBOX;
  return longitude >= west && longitude <= east && latitude >= south && latitude <= north;
}

export function formatCoordinates(latitude: number, longitude: number): string {
  return `${latitude}, ${longitude}`;
}
