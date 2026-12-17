import type { Metadata } from 'next';
import Link from 'next/link';

import { EmptyState, PageHeader } from '../../components/ui';
import {
  countByLevel,
  formatAge,
  freshnessLevel,
  freshnessVisuals,
  sortByAttention,
} from '../../features/freshness/freshness';
import { FreshnessBadge } from '../../features/freshness/freshness-badge';
import { requireAdmin } from '../../lib/auth';

export const metadata: Metadata = { title: 'Frescura - HayCerca' };
export const dynamic = 'force-dynamic';

export default async function FreshnessPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from('businesses')
    .select('id, name, last_stock_update_at, categories(name)')
    .eq('verification', 'verificado');
  if (error) throw new Error('No se pudieron cargar los negocios.');

  const now = new Date();
  const items = sortByAttention(
    data.map((b) => ({
      id: b.id,
      name: b.name,
      category: b.categories?.name ?? '',
      lastConfirmedAt: b.last_stock_update_at,
    })),
    now,
  );
  const counts = countByLevel(items, now);

  return (
    <>
      <PageHeader
        title="Frescura"
        description="Qué tan al día está la información de cada negocio verificado. Pasadas 48 horas sin confirmar, sus productos vuelven a 'sin confirmar'."
      />

      <div className="summary">
        {(['vencido', 'por_vencer', 'fresco'] as const).map((level) => (
          <div key={level} className="summary-item">
            <strong>{counts[level]}</strong>
            <FreshnessBadge level={level} />
          </div>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState>
          Todavía no hay negocios verificados. Cuando verifiques el primero aparecerá aquí.
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Negocio</th>
                <th scope="col">Categoría</th>
                <th scope="col">Estado</th>
                <th scope="col">Última confirmación</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link href={`/negocios/${item.id}`}>{item.name}</Link>
                  </td>
                  <td>{item.category}</td>
                  <td>
                    <FreshnessBadge level={freshnessLevel(item.lastConfirmedAt, now)} />
                  </td>
                  <td>{formatAge(item.lastConfirmedAt, now)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="muted">
        Leyenda: {freshnessVisuals.fresco.label} (hasta 24 horas),{' '}
        {freshnessVisuals.por_vencer.label} (entre 24 y 48 horas), {freshnessVisuals.vencido.label}{' '}
        (más de 48 horas o nunca confirmó).
      </p>
    </>
  );
}
