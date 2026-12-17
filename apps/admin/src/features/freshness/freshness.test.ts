import { describe, expect, it } from 'vitest';

import { countByLevel, formatAge, freshnessLevel, sortByAttention } from './freshness';

const now = new Date('2026-12-10T12:00:00Z');
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600_000).toISOString();

describe('freshnessLevel', () => {
  it('es fresco hasta 24 horas', () => {
    expect(freshnessLevel(hoursAgo(0), now)).toBe('fresco');
    expect(freshnessLevel(hoursAgo(24), now)).toBe('fresco');
  });
  it('es por vencer entre 24 y 48 horas', () => {
    expect(freshnessLevel(hoursAgo(24.1), now)).toBe('por_vencer');
    expect(freshnessLevel(hoursAgo(47.9), now)).toBe('por_vencer');
  });
  it('es vencido desde 48 horas o si nunca confirmó', () => {
    expect(freshnessLevel(hoursAgo(48), now)).toBe('vencido');
    expect(freshnessLevel(null, now)).toBe('vencido');
    expect(freshnessLevel('no es fecha', now)).toBe('vencido');
  });
  it('una fecha futura cuenta como reciente', () => {
    expect(freshnessLevel(hoursAgo(-2), now)).toBe('fresco');
  });
});

describe('formatAge', () => {
  it('formatea minutos, horas y días en español', () => {
    expect(formatAge(null, now)).toBe('Nunca');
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
});

describe('countByLevel y sortByAttention', () => {
  const items = [
    { id: 'a', lastConfirmedAt: hoursAgo(2) },
    { id: 'b', lastConfirmedAt: null },
    { id: 'c', lastConfirmedAt: hoursAgo(30) },
    { id: 'd', lastConfirmedAt: hoursAgo(60) },
    { id: 'e', lastConfirmedAt: hoursAgo(26) },
  ];
  it('cuenta por nivel', () => {
    expect(countByLevel(items, now)).toEqual({ fresco: 1, por_vencer: 2, vencido: 2 });
  });
  it('pone primero lo que necesita atención y el más viejo antes', () => {
    expect(sortByAttention(items, now).map((i) => i.id)).toEqual(['b', 'd', 'c', 'e', 'a']);
  });
});
