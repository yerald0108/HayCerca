import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { StockStatusLegend } from './stock-status-legend';

afterEach(cleanup);

describe('StockStatusLegend', () => {
  it('muestra los tres estados con texto', () => {
    render(<StockStatusLegend />);

    expect(screen.getByText('Hay')).toBeDefined();
    expect(screen.getByText('No hay')).toBeDefined();
    expect(screen.getByText('Sin confirmar')).toBeDefined();
  });
});
