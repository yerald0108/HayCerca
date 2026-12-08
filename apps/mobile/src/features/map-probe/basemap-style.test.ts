import { buildBasemapStyle } from './basemap-style';
import { GLYPH_FONTS } from './map-assets';

const GLYPHS = 'file:///data/maps/fonts/{fontstack}/{range}.pbf';
const style = buildBasemapStyle('file:///data/maps/boyeros.pmtiles', GLYPHS);

describe('buildBasemapStyle', () => {
  it('apunta a los glifos locales y al archivo del mapa', () => {
    expect(style.glyphs).toBe(GLYPHS);
    expect(JSON.stringify(style.sources)).toContain('pmtiles://file:///data/maps/boyeros.pmtiles');
  });

  it('solo usa tipografías que la app descarga', () => {
    const used = new Set<string>();
    for (const layer of style.layers) {
      const layout = 'layout' in layer ? (layer.layout as Record<string, unknown>) : undefined;
      const fonts = layout?.['text-font'];
      if (Array.isArray(fonts)) fonts.forEach((font) => used.add(String(font)));
    }
    expect(used.size).toBeGreaterThan(0);
    for (const font of used) expect(GLYPH_FONTS).toContain(font);
  });

  it('tiene etiquetas de calles y de lugares', () => {
    const ids = style.layers.map((layer) => layer.id);
    expect(ids).toEqual(
      expect.arrayContaining(['road-labels-major', 'road-labels-minor', 'place-labels']),
    );
  });
});
