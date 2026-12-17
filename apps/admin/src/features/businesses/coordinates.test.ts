import { describe, expect, it } from 'vitest';

import { formatCoordinates, isInsideBoyeros, parseCoordinates } from './coordinates';

describe('parseCoordinates', () => {
  it('lee "lat, lng" como lo copia Google Maps', () => {
    expect(parseCoordinates('23.0123, -82.4012')).toEqual({
      latitude: 23.0123,
      longitude: -82.4012,
    });
    expect(parseCoordinates('  23.0123,-82.4012 ')).toEqual({
      latitude: 23.0123,
      longitude: -82.4012,
    });
    expect(parseCoordinates('23.0123 -82.4012')).toEqual({
      latitude: 23.0123,
      longitude: -82.4012,
    });
  });
  it('rechaza lo que no son dos números válidos', () => {
    expect(parseCoordinates('')).toBeNull();
    expect(parseCoordinates('23.0123')).toBeNull();
    expect(parseCoordinates('abc, def')).toBeNull();
    expect(parseCoordinates('23.0, -82.4, 5')).toBeNull();
    expect(parseCoordinates('23,0123, -82,4012')).toBeNull();
    expect(parseCoordinates('95, -82')).toBeNull();
    expect(parseCoordinates('23, -200')).toBeNull();
  });
});

describe('isInsideBoyeros', () => {
  it('detecta puntos dentro y fuera del mapa', () => {
    expect(isInsideBoyeros({ latitude: 23.0, longitude: -82.4 })).toBe(true);
    expect(isInsideBoyeros({ latitude: 23.13, longitude: -82.38 })).toBe(false);
    expect(isInsideBoyeros({ latitude: 23.0, longitude: -82.6 })).toBe(false);
  });
});

describe('formatCoordinates', () => {
  it('une latitud y longitud', () => {
    expect(formatCoordinates(23.01, -82.4)).toBe('23.01, -82.4');
  });
});
