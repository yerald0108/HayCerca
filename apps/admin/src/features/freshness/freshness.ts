import { STOCK_TTL_HOURS } from '@haycerca/shared';

export type FreshnessLevel = 'fresco' | 'por_vencer' | 'vencido';

const HOUR_MS = 60 * 60 * 1000;
const WARN_AFTER_HOURS = 24;

/**
 * Semáforo de un negocio según su confirmación más reciente:
 * verde hasta 24 h, amarillo entre 24 h y 48 h, rojo a partir de 48 h o si nunca confirmó.
 */
export function freshnessLevel(lastConfirmedAt: string | null, now: Date): FreshnessLevel {
  if (!lastConfirmedAt) return 'vencido';
  const time = new Date(lastConfirmedAt).getTime();
  if (Number.isNaN(time)) return 'vencido';
  const hours = Math.max(0, now.getTime() - time) / HOUR_MS;
  if (hours >= STOCK_TTL_HOURS) return 'vencido';
  if (hours > WARN_AFTER_HOURS) return 'por_vencer';
  return 'fresco';
}

export const freshnessVisuals: Record<
  FreshnessLevel,
  { label: string; tone: 'ok' | 'warn' | 'danger'; icon: 'check' | 'clock' | 'cross' }
> = {
  fresco: { label: 'Al día', tone: 'ok', icon: 'check' },
  por_vencer: { label: 'Por vencer', tone: 'warn', icon: 'clock' },
  vencido: { label: 'Desactualizado', tone: 'danger', icon: 'cross' },
};

export { formatAge } from '@haycerca/shared';

export type FreshnessInput = { id: string; lastConfirmedAt: string | null };

const LEVEL_ORDER: Record<FreshnessLevel, number> = { vencido: 0, por_vencer: 1, fresco: 2 };

/** Cuenta cuántos negocios hay en cada nivel. */
export function countByLevel(items: FreshnessInput[], now: Date): Record<FreshnessLevel, number> {
  const counts: Record<FreshnessLevel, number> = { fresco: 0, por_vencer: 0, vencido: 0 };
  for (const item of items) counts[freshnessLevel(item.lastConfirmedAt, now)] += 1;
  return counts;
}

/** Ordena primero lo que necesita atención: desactualizados, luego por vencer; dentro de cada nivel, el más viejo primero. */
export function sortByAttention<T extends FreshnessInput>(items: T[], now: Date): T[] {
  const time = (value: string | null) => (value ? new Date(value).getTime() || 0 : 0);
  return [...items].sort((a, b) => {
    const byLevel =
      LEVEL_ORDER[freshnessLevel(a.lastConfirmedAt, now)] -
      LEVEL_ORDER[freshnessLevel(b.lastConfirmedAt, now)];
    return byLevel !== 0 ? byLevel : time(a.lastConfirmedAt) - time(b.lastConfirmedAt);
  });
}
