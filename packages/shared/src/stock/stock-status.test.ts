import { describe, expect, it } from 'vitest';

import { DEFAULT_STOCK_STATUS, stockStatusSchema } from './stock-status';

describe('stockStatusSchema', () => {
  it('acepta los tres estados del modelo', () => {
    expect(stockStatusSchema.options).toEqual(['disponible', 'agotado', 'sin_confirmar']);
  });

  it('rechaza un estado desconocido', () => {
    expect(stockStatusSchema.safeParse('quizas').success).toBe(false);
  });

  it('usa sin_confirmar por defecto', () => {
    expect(DEFAULT_STOCK_STATUS).toBe('sin_confirmar');
  });
});
