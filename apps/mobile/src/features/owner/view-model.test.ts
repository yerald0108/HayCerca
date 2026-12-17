import { STOCK_TTL_HOURS } from '@haycerca/shared';

import type { PendingOp, SnapshotProduct } from './types';
import { buildProductViews, reconfirmableStatuses } from './view-model';

const now = new Date('2026-12-15T12:00:00.000Z');
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3_600_000).toISOString();

const arroz: SnapshotProduct = {
  productId: 'p-arroz',
  name: 'Arroz',
  presentation: '1 lb',
  sortOrder: 1,
  status: 'disponible',
  confirmedAt: hoursAgo(2),
};
const aceite: SnapshotProduct = {
  productId: 'p-aceite',
  name: 'Aceite',
  presentation: null,
  sortOrder: 2,
  status: 'agotado',
  confirmedAt: hoursAgo(STOCK_TTL_HOURS + 1),
};
const cerveza: SnapshotProduct = {
  productId: 'p-cerveza',
  name: 'Cerveza',
  presentation: null,
  sortOrder: 3,
  status: 'sin_confirmar',
  confirmedAt: null,
};

describe('buildProductViews', () => {
  it('aplica la regla de 48 horas a lo que dice el servidor', () => {
    const views = buildProductViews([arroz, aceite, cerveza], [], now);
    expect(views.map((v) => [v.name, v.status, v.pending])).toEqual([
      ['Arroz', 'disponible', false],
      ['Aceite', 'sin_confirmar', false],
      ['Cerveza', 'sin_confirmar', false],
    ]);
  });

  it('el cambio pendiente manda sobre el estado del servidor', () => {
    const pending: PendingOp[] = [
      { opId: 'o1', productId: 'p-arroz', status: 'agotado', changedAt: hoursAgo(0.1) },
      { opId: 'o2', productId: 'p-cerveza', status: 'disponible', changedAt: hoursAgo(1) },
    ];
    const views = buildProductViews([arroz, aceite, cerveza], pending, now);
    expect(views.find((v) => v.productId === 'p-arroz')).toMatchObject({
      status: 'agotado',
      pending: true,
      confirmedAt: pending[0]?.changedAt,
    });
    expect(views.find((v) => v.productId === 'p-cerveza')).toMatchObject({
      status: 'disponible',
      pending: true,
    });
    expect(views.find((v) => v.productId === 'p-aceite')?.pending).toBe(false);
  });

  it('si hay varios pendientes del mismo producto gana el más reciente', () => {
    const pending: PendingOp[] = [
      { opId: 'o1', productId: 'p-arroz', status: 'agotado', changedAt: hoursAgo(3) },
      { opId: 'o2', productId: 'p-arroz', status: 'disponible', changedAt: hoursAgo(1) },
    ];
    expect(buildProductViews([arroz], pending, now)[0]?.status).toBe('disponible');
  });

  it('ordena por orden del catálogo y luego por nombre', () => {
    const a = { ...arroz, sortOrder: 0, name: 'Zeta', productId: 'z' };
    const b = { ...arroz, sortOrder: 0, name: 'Alfa', productId: 'a' };
    expect(buildProductViews([a, b], [], now).map((v) => v.name)).toEqual(['Alfa', 'Zeta']);
  });
});

describe('reconfirmableStatuses', () => {
  it('excluye los productos sin confirmar', () => {
    const views = buildProductViews([arroz, aceite, cerveza], [], now);
    expect(reconfirmableStatuses(views)).toEqual([{ productId: 'p-arroz', status: 'disponible' }]);
  });
});
