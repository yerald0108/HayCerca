import { fireEvent, render, screen } from '@testing-library/react-native';

import { ProductCard } from './product-card';
import type { ProductView } from './types';

const now = new Date('2026-12-15T12:00:00.000Z');
const product: ProductView = {
  productId: 'p1',
  name: 'Arroz',
  presentation: '1 lb',
  status: 'disponible',
  confirmedAt: '2026-12-15T09:00:00.000Z',
  pending: false,
};

describe('ProductCard', () => {
  it('muestra nombre, estado con texto y hace cuánto se actualizó', () => {
    render(<ProductCard product={product} now={now} onSetStatus={() => undefined} />);
    expect(screen.getByText('Arroz (1 lb)')).toBeTruthy();
    expect(screen.getAllByText('Hay').length).toBeGreaterThan(0);
    expect(screen.getByText('Actualizado hace 3 horas')).toBeTruthy();
    expect(screen.queryByText('Sin enviar')).toBeNull();
  });

  it('marca "Sin enviar" cuando el cambio está pendiente', () => {
    render(
      <ProductCard
        product={{ ...product, pending: true }}
        now={now}
        onSetStatus={() => undefined}
      />,
    );
    expect(screen.getByText('Sin enviar')).toBeTruthy();
  });

  it('los botones avisan qué estado eligió el dueño', () => {
    const onSetStatus = jest.fn();
    render(<ProductCard product={product} now={now} onSetStatus={onSetStatus} />);
    fireEvent.press(screen.getByLabelText('Agotado: Arroz (1 lb)'));
    fireEvent.press(screen.getByLabelText('Hay: Arroz (1 lb)'));
    expect(onSetStatus).toHaveBeenNthCalledWith(1, 'p1', 'agotado');
    expect(onSetStatus).toHaveBeenNthCalledWith(2, 'p1', 'disponible');
  });

  it('el botón del estado actual aparece seleccionado', () => {
    render(<ProductCard product={product} now={now} onSetStatus={() => undefined} />);
    expect(screen.getByLabelText('Hay: Arroz (1 lb)').props.accessibilityState).toEqual({
      selected: true,
    });
    expect(screen.getByLabelText('Agotado: Arroz (1 lb)').props.accessibilityState).toEqual({
      selected: false,
    });
  });
});
