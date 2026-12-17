import { parseProductRows } from './owner-api';

describe('parseProductRows', () => {
  it('convierte las filas del servidor en productos', () => {
    const rows = [
      {
        product_id: 'p1',
        status: 'disponible',
        confirmed_at: '2026-12-15T10:00:00+00:00',
        products: { name: 'Arroz', presentation: '1 lb', sort_order: 1, active: true },
      },
    ];
    expect(parseProductRows(rows)).toEqual([
      {
        productId: 'p1',
        name: 'Arroz',
        presentation: '1 lb',
        sortOrder: 1,
        status: 'disponible',
        confirmedAt: '2026-12-15T10:00:00+00:00',
      },
    ]);
  });

  it('descarta productos dados de baja o que el dueño no puede leer', () => {
    const rows = [
      {
        product_id: 'p1',
        status: 'agotado',
        confirmed_at: null,
        products: { name: 'Viejo', presentation: null, sort_order: 0, active: false },
      },
      { product_id: 'p2', status: 'agotado', confirmed_at: null, products: null },
    ];
    expect(parseProductRows(rows)).toEqual([]);
  });

  it('falla si la respuesta no tiene la forma esperada', () => {
    expect(() => parseProductRows([{ product_id: 1 }])).toThrow();
    expect(() => parseProductRows(null)).toThrow();
  });
});
