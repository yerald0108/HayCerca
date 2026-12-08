import { fontsBaseUrl, glyphUrl } from './map-assets';

const MAP_URL = 'https://abc.supabase.co/storage/v1/object/public/mapas/boyeros.pmtiles';

describe('map-assets', () => {
  it('deriva la carpeta de tipografías junto al mapa', () => {
    expect(fontsBaseUrl(MAP_URL)).toBe(
      'https://abc.supabase.co/storage/v1/object/public/mapas/fonts/',
    );
  });

  it('construye la URL de cada archivo de glifos', () => {
    expect(glyphUrl(MAP_URL, 'NotoSansRegular')).toBe(
      'https://abc.supabase.co/storage/v1/object/public/mapas/fonts/NotoSansRegular/0-255.pbf',
    );
  });
});
