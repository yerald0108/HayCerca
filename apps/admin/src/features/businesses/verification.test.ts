import { describe, expect, it } from 'vitest';

import { verificationBlockers } from './verification';

const ready = { hasCategory: true, hasCoordinates: true, productCount: 2, activeOwnerCount: 1 };

describe('verificationBlockers', () => {
  it('no hay bloqueos si el negocio está completo', () => {
    expect(verificationBlockers(ready)).toEqual([]);
  });
  it('lista cada requisito que falta', () => {
    expect(verificationBlockers({ ...ready, productCount: 0 })).toEqual([
      'Asignar al menos un producto',
    ]);
    expect(verificationBlockers({ ...ready, activeOwnerCount: 0 })).toEqual([
      'Crear una cuenta de dueño activa',
    ]);
    expect(
      verificationBlockers({
        hasCategory: false,
        hasCoordinates: false,
        productCount: 0,
        activeOwnerCount: 0,
      }),
    ).toHaveLength(4);
  });
});
