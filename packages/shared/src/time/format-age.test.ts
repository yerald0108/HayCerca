import { describe, expect, it } from 'vitest';

import { formatAge } from './format-age';

const now = new Date('2026-12-14T12:00:00.000Z');
const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 3_600_000).toISOString();

describe('formatAge', () => {
  it('formatea minutos, horas y días en español', () => {
    expect(formatAge(null, now)).toBe('Nunca');
    expect(formatAge('no es fecha', now)).toBe('Nunca');
    expect(formatAge(hoursAgo(0), now)).toBe('hace un momento');
    expect(formatAge(new Date(now.getTime() - 60_000).toISOString(), now)).toBe('hace 1 minuto');
    expect(formatAge(new Date(now.getTime() - 5 * 60_000).toISOString(), now)).toBe(
      'hace 5 minutos',
    );
    expect(formatAge(hoursAgo(1), now)).toBe('hace 1 hora');
    expect(formatAge(hoursAgo(5), now)).toBe('hace 5 horas');
    expect(formatAge(hoursAgo(24), now)).toBe('hace 1 día');
    expect(formatAge(hoursAgo(75), now)).toBe('hace 3 días');
  });
  it('una fecha futura se muestra como "hace un momento"', () => {
    expect(formatAge(hoursAgo(-2), now)).toBe('hace un momento');
  });
});
