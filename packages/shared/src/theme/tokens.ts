import type { StockStatus } from '../stock/stock-status';

export const colors = {
  background: '#FFFFFF',
  surface: '#F4F5F7',
  border: '#C9CED6',
  text: '#111827',
  textMuted: '#4B5563',
  primary: '#0B4F8A',
  onPrimary: '#FFFFFF',
  available: '#14652F',
  soldOut: '#A11B1B',
  unconfirmed: '#55606E',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { sm: 6, md: 12 } as const;

export const fontSize = { caption: 14, body: 17, subtitle: 20, title: 26 } as const;

export const MIN_TOUCH_TARGET = 48;

export const ICON_SIZE = 24;

/** Cada estado se distingue por color, icono y texto, nunca solo por color. */
export const stockStatusVisuals = {
  disponible: { label: 'Hay', color: colors.available, icon: 'check' },
  agotado: { label: 'No hay', color: colors.soldOut, icon: 'cross' },
  sin_confirmar: { label: 'Sin confirmar', color: colors.unconfirmed, icon: 'question' },
} as const satisfies Record<
  StockStatus,
  { label: string; color: string; icon: 'check' | 'cross' | 'question' }
>;
