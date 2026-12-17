import { fireEvent, render, screen } from '@testing-library/react-native';

import { OwnerScreenView } from './owner-screen-view';
import type { ProductView } from './types';

const now = new Date('2026-12-15T12:00:00.000Z');
const product: ProductView = {
  productId: 'p1',
  name: 'Arroz',
  presentation: null,
  status: 'disponible',
  confirmedAt: '2026-12-15T09:00:00.000Z',
  pending: false,
};

const handlers = {
  onBack: jest.fn(),
  onSetStatus: jest.fn(),
  onConfirmAll: jest.fn(),
  onSyncNow: jest.fn(),
  onSignOut: jest.fn(),
};

function view(overrides: Partial<Parameters<typeof OwnerScreenView>[0]> = {}) {
  return (
    <OwnerScreenView
      businessName="Bodega Central"
      products={[product]}
      now={now}
      status={{ tone: 'ok', text: 'Todo enviado.', canSyncNow: false }}
      loading={false}
      canConfirmAll
      {...handlers}
      {...overrides}
    />
  );
}

describe('OwnerScreenView', () => {
  beforeEach(() => jest.clearAllMocks());

  it('muestra el negocio, el aviso de sincronización y los productos', () => {
    render(view());
    expect(screen.getByText('Bodega Central')).toBeTruthy();
    expect(screen.getByText('Todo enviado.')).toBeTruthy();
    expect(screen.getByText('Arroz')).toBeTruthy();
  });

  it('"Todo sigue igual" y "Cerrar sesión" avisan', () => {
    render(view());
    fireEvent.press(screen.getByLabelText(/Todo sigue igual/));
    fireEvent.press(screen.getByLabelText('Cerrar sesión'));
    expect(handlers.onConfirmAll).toHaveBeenCalled();
    expect(handlers.onSignOut).toHaveBeenCalled();
  });

  it('"Todo sigue igual" no se puede pulsar si no hay nada que confirmar', () => {
    render(view({ canConfirmAll: false }));
    fireEvent.press(screen.getByLabelText(/Todo sigue igual/));
    expect(handlers.onConfirmAll).not.toHaveBeenCalled();
  });

  it('muestra "Sincronizar ahora" solo cuando corresponde', () => {
    const { rerender } = render(view());
    expect(screen.queryByText('Sincronizar ahora')).toBeNull();
    rerender(view({ status: { tone: 'info', text: '2 cambios sin enviar', canSyncNow: true } }));
    fireEvent.press(screen.getByLabelText('Sincronizar ahora'));
    expect(handlers.onSyncNow).toHaveBeenCalled();
  });

  it('sin datos descargados explica que la primera vez hace falta internet', () => {
    render(view({ products: null }));
    expect(screen.getByText(/necesitas internet/)).toBeTruthy();
    expect(screen.getByLabelText('Cerrar sesión')).toBeTruthy();
  });

  it('con negocio sin productos lo explica', () => {
    render(view({ products: [] }));
    expect(screen.getByText(/todavía no tiene productos asignados/)).toBeTruthy();
  });

  it('mientras carga muestra un mensaje', () => {
    render(view({ loading: true, products: null }));
    expect(screen.getByText('Cargando...')).toBeTruthy();
  });
});
