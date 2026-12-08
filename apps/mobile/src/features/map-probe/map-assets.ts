/** Tipografías (glifos) que el mapa necesita para escribir texto sin conexión. */
export const GLYPH_FONTS = ['NotoSansRegular', 'NotoSansMedium'] as const;

/** Rango 0-255 cubre el alfabeto latino, los acentos y la ñ. */
export const GLYPH_RANGE = '0-255';

/**
 * Las tipografías viven en la carpeta `fonts/` junto al archivo del mapa.
 * Ejemplo: .../mapas/boyeros.pmtiles -> .../mapas/fonts/
 */
export function fontsBaseUrl(mapUrl: string): string {
  return `${mapUrl.slice(0, mapUrl.lastIndexOf('/') + 1)}fonts/`;
}

export function glyphUrl(mapUrl: string, font: string): string {
  return `${fontsBaseUrl(mapUrl)}${font}/${GLYPH_RANGE}.pbf`;
}
