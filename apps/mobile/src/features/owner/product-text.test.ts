import { productTitle, updatedText } from './product-text';
import type { ProductView } from './types';

const now = new Date('2026-12-15T12:00:00.000Z');
const view: ProductView = {
  productId: 'p',
  name: 'Arroz',
  presentation: '1 lb',
  status: 'disponible',
  confirmedAt: '2026-12-15T09:00:00.000Z',
  pending: false,
};

describe('updatedText', () => {
  it('muestra hace cuánto se actualizó', () => {
    expect(updatedText(view, now)).toBe('Actualizado hace 3 horas');
  });
  it('sin fecha dice que aún no se confirmó', () => {
    expect(updatedText({ ...view, confirmedAt: null }, now)).toBe('Aún sin confirmar');
  });
});

describe('productTitle', () => {
  it('añade la presentación si existe', () => {
    expect(productTitle(view)).toBe('Arroz (1 lb)');
    expect(productTitle({ ...view, presentation: null })).toBe('Arroz');
  });
});
