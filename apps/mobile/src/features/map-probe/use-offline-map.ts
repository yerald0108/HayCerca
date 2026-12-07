import { Directory, File, Paths } from 'expo-file-system';
import { useState } from 'react';

const mapsDirectory = new Directory(Paths.document, 'maps');
const mapFile = new File(mapsDirectory, 'boyeros.pmtiles');

type OfflineMapState =
  | { status: 'missing'; error?: string }
  | { status: 'downloading' }
  | { status: 'ready'; uri: string; sizeBytes: number };

function readState(): OfflineMapState {
  return mapFile.exists
    ? { status: 'ready', uri: mapFile.uri, sizeBytes: mapFile.size }
    : { status: 'missing' };
}

export function useOfflineMap() {
  const [state, setState] = useState<OfflineMapState>(readState);

  async function download(url: string) {
    setState({ status: 'downloading' });
    try {
      mapsDirectory.create({ idempotent: true, intermediates: true });
      // Se descarga a un archivo temporal para no dar por bueno un mapa incompleto.
      // La instancia es local porque move() cambia la ruta del objeto que se mueve.
      const partialFile = new File(mapsDirectory, 'boyeros.partial');
      await File.downloadFileAsync(url, partialFile, { idempotent: true });
      await partialFile.move(mapFile);
      setState(readState());
    } catch (error) {
      setState({
        status: 'missing',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  function remove() {
    if (mapFile.exists) mapFile.delete();
    setState(readState());
  }

  return { state, download, remove };
}
