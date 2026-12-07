import type { StyleSpecification } from '@maplibre/maplibre-react-native';

/** Estilo mínimo sin etiquetas: las etiquetas requieren glifos locales (ver deuda técnica). */
export function buildBasemapStyle(fileUri: string): StyleSpecification {
  return {
    version: 8,
    sources: { basemap: { type: 'vector', url: `pmtiles://${fileUri}` } },
    layers: [
      { id: 'background', type: 'background', paint: { 'background-color': '#E5E7EB' } },
      {
        id: 'earth',
        type: 'fill',
        source: 'basemap',
        'source-layer': 'earth',
        paint: { 'fill-color': '#F4F1EA' },
      },
      {
        id: 'water',
        type: 'fill',
        source: 'basemap',
        'source-layer': 'water',
        paint: { 'fill-color': '#9CC3E6' },
      },
      {
        id: 'buildings',
        type: 'fill',
        source: 'basemap',
        'source-layer': 'buildings',
        paint: { 'fill-color': '#D6D0C4' },
      },
      {
        id: 'roads',
        type: 'line',
        source: 'basemap',
        'source-layer': 'roads',
        paint: { 'line-color': '#6B7280', 'line-width': 1.5 },
      },
    ],
  };
}
