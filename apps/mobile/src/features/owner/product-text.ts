import { formatAge } from '@haycerca/shared';

import type { ProductView } from './types';

/** "Actualizado hace 3 horas"; si nunca se confirmó o ya venció, lo dice con claridad. */
export function updatedText(view: ProductView, now: Date): string {
  if (view.confirmedAt === null) return 'Aún sin confirmar';
  return `Actualizado ${formatAge(view.confirmedAt, now)}`;
}

export function productTitle(view: Pick<ProductView, 'name' | 'presentation'>): string {
  return view.presentation ? `${view.name} (${view.presentation})` : view.name;
}
