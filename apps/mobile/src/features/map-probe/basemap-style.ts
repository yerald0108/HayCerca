import type { StyleSpecification } from '@maplibre/maplibre-react-native';

import { GLYPH_FONTS } from './map-assets';

const [FONT_REGULAR, FONT_MEDIUM] = GLYPH_FONTS;

type RoadWidths = { highway: number; major: number; medium: number; minor: number };

/** Ancho de calle según su jerarquía (`kind` en el esquema de Protomaps) y el zoom. */
function roadWidth(stops: [number, RoadWidths][], extra = 0) {
  return [
    'interpolate',
    ['exponential', 1.5],
    ['zoom'],
    ...stops.flatMap(([zoom, w]) => [
      zoom,
      [
        'match',
        ['get', 'kind'],
        'highway',
        w.highway + extra,
        'major_road',
        w.major + extra,
        'medium_road',
        w.medium + extra,
        w.minor + extra,
      ],
    ]),
  ];
}

const ROAD_STOPS: [number, RoadWidths][] = [
  [11, { highway: 1.5, major: 1, medium: 0.5, minor: 0.3 }],
  [14, { highway: 5, major: 4, medium: 3, minor: 2 }],
  [17, { highway: 14, major: 11, medium: 8, minor: 6 }],
  [20, { highway: 40, major: 32, medium: 24, minor: 18 }],
];

const DRIVABLE = ['highway', 'major_road', 'medium_road', 'minor_road', 'other'];
const MAJOR = ['highway', 'major_road', 'medium_road'];
const MINOR = ['minor_road', 'other'];

const textHalo = { 'text-halo-color': '#FFFFFF', 'text-halo-width': 2 };

/**
 * Estilo del mapa base. Las etiquetas leen sus tipografías del teléfono (`glyphsUri`),
 * por eso funcionan sin conexión. Los nombres de las fuentes deben coincidir con `GLYPH_FONTS`.
 */
export function buildBasemapStyle(fileUri: string, glyphsUri: string): StyleSpecification {
  return {
    version: 8,
    glyphs: glyphsUri,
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
        paint: { 'fill-color': '#DDD6C8', 'fill-outline-color': '#C9C1B0' },
      },
      {
        id: 'roads-casing',
        type: 'line',
        source: 'basemap',
        'source-layer': 'roads',
        filter: ['match', ['get', 'kind'], DRIVABLE, true, false],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#A8A18F',
          'line-width': roadWidth(ROAD_STOPS, 1.5),
        },
      },
      {
        id: 'roads',
        type: 'line',
        source: 'basemap',
        'source-layer': 'roads',
        filter: ['match', ['get', 'kind'], DRIVABLE, true, false],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': [
            'match',
            ['get', 'kind'],
            'highway',
            '#F6C177',
            'major_road',
            '#FBDDA0',
            '#FFFFFF',
          ],
          'line-width': roadWidth(ROAD_STOPS),
        },
      },
      {
        id: 'roads-path',
        type: 'line',
        source: 'basemap',
        'source-layer': 'roads',
        minzoom: 15,
        filter: ['==', ['get', 'kind'], 'path'],
        paint: { 'line-color': '#A8A18F', 'line-width': 1, 'line-dasharray': [2, 2] },
      },
      {
        id: 'road-labels-major',
        type: 'symbol',
        source: 'basemap',
        'source-layer': 'roads',
        minzoom: 13,
        filter: ['all', ['has', 'name'], ['match', ['get', 'kind'], MAJOR, true, false]],
        layout: {
          'symbol-placement': 'line',
          'text-field': ['get', 'name'],
          'text-font': [FONT_MEDIUM],
          'text-size': ['interpolate', ['linear'], ['zoom'], 13, 10, 18, 15],
          'text-letter-spacing': 0.05,
        },
        paint: { 'text-color': '#374151', ...textHalo },
      },
      {
        id: 'road-labels-minor',
        type: 'symbol',
        source: 'basemap',
        'source-layer': 'roads',
        minzoom: 15,
        filter: ['all', ['has', 'name'], ['match', ['get', 'kind'], MINOR, true, false]],
        layout: {
          'symbol-placement': 'line',
          'text-field': ['get', 'name'],
          'text-font': [FONT_REGULAR],
          'text-size': ['interpolate', ['linear'], ['zoom'], 15, 10, 18, 14],
        },
        paint: { 'text-color': '#4B5563', ...textHalo },
      },
      {
        id: 'place-labels',
        type: 'symbol',
        source: 'basemap',
        'source-layer': 'places',
        maxzoom: 17,
        filter: [
          'all',
          ['has', 'name'],
          ['match', ['get', 'kind'], ['locality', 'neighbourhood', 'macrohood'], true, false],
        ],
        layout: {
          'text-field': ['get', 'name'],
          'text-font': [FONT_MEDIUM],
          'text-size': ['interpolate', ['linear'], ['zoom'], 11, 12, 16, 17],
          'text-transform': 'uppercase',
          'text-letter-spacing': 0.08,
          'text-max-width': 8,
        },
        paint: { 'text-color': '#1F2937', ...textHalo },
      },
    ],
  } as StyleSpecification;
}
