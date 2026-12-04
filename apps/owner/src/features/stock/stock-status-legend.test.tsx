import { render, screen } from '@testing-library/react-native';

import { StockStatusLegend } from './stock-status-legend';

describe('StockStatusLegend', () => {
  it('muestra los tres estados con texto', () => {
    render(<StockStatusLegend />);

    expect(screen.getByText('Hay')).toBeTruthy();
    expect(screen.getByText('No hay')).toBeTruthy();
    expect(screen.getByText('Sin confirmar')).toBeTruthy();
  });
});
