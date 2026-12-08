import { Directory, File, Paths } from 'expo-file-system';
import { useState } from 'react';

import { GLYPH_FONTS, GLYPH_RANGE, glyphUrl } from './map-assets';

const mapsDirectory = new Directory(Paths.document, 'maps');
const fontsDirectory = new Directory(mapsDirectory, 'fonts');
const mapFile = new File(mapsDirectory, 'boyeros.pmtiles');

/** Un archivo de glifos real pesa decenas de KB; menos que esto es una página de error. */
const MIN_GLYPH_BYTES = 1024;

type OfflineMapState =
  | { status: 'missing'; error?: string }
  | { status: 'downloading' }
  | { status: 'ready'; uri: string; glyphsUri: string; sizeBytes: number };

function glyphFile(font: string): File {
  return new File(new Directory(fontsDirectory, font), `${GLYPH_RANGE}.pbf`);
}

function withTrailingSlash(uri: string): string {
  return uri.endsWith('/') ? uri : `${uri}/`;
}

function readState(): OfflineMapState {
  const fontsReady = GLYPH_FONTS.every((font) => glyphFile(font).exists);
  if (!mapFile.exists || !fontsReady) return { status: 'missing' };
  return {
    status: 'ready',
    uri: mapFile.uri,
    glyphsUri: `${withTrailingSlash(fontsDirectory.uri)}{fontstack}/{range}.pbf`,
    sizeBytes: mapFile.size,
  };
}

async function downloadMap(url: string) {
  // Se descarga a un archivo temporal para no dar por bueno un mapa incompleto.
  // La instancia es local porque move() cambia la ruta del objeto que se mueve.
  const partialFile = new File(mapsDirectory, 'boyeros.partial');
  await File.downloadFileAsync(url, partialFile, { idempotent: true });
  await partialFile.move(mapFile);
}

async function downloadGlyphs(mapUrl: string) {
  for (const font of GLYPH_FONTS) {
    const target = glyphFile(font);
    if (target.exists) continue;
    const directory = new Directory(fontsDirectory, font);
    directory.create({ idempotent: true, intermediates: true });
    const partialFile = new File(directory, `${GLYPH_RANGE}.partial`);
    await File.downloadFileAsync(glyphUrl(mapUrl, font), partialFile, { idempotent: true });
    if (partialFile.size < MIN_GLYPH_BYTES) {
      partialFile.delete();
      throw new Error(`No se encontró la tipografía ${font} junto al mapa.`);
    }
    await partialFile.move(target);
  }
}

export function useOfflineMap() {
  const [state, setState] = useState<OfflineMapState>(readState);

  async function download(url: string) {
    setState({ status: 'downloading' });
    try {
      mapsDirectory.create({ idempotent: true, intermediates: true });
      // Si el mapa ya está en el teléfono solo se completan las tipografías que falten.
      if (!mapFile.exists) await downloadMap(url);
      await downloadGlyphs(url);
      setState(readState());
    } catch (error) {
      setState({
        status: 'missing',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  function remove() {
    if (mapsDirectory.exists) mapsDirectory.delete();
    setState(readState());
  }

  return { state, download, remove };
}
