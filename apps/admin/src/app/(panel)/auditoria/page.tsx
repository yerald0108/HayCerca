import type { Metadata } from 'next';
import Link from 'next/link';

import { Badge, EmptyState, Field, PageHeader } from '../../../components/ui';
import { AUDIT_PAGE_SIZE, listAuditEntries, outcomeLabels } from '../../../features/audit/queries';
import { listProducts } from '../../../features/catalog/queries';
import { StockStatusLegend } from '../../../features/stock/stock-status-legend';
import { requireAdmin } from '../../../lib/auth';

export const metadata: Metadata = { title: 'Auditoría - HayCerca' };
export const dynamic = 'force-dynamic';

type SearchParams = { negocio?: string; producto?: string; resultado?: string; pagina?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const statusLabels = {
  disponible: 'Disponible',
  agotado: 'Agotado',
  sin_confirmar: 'Sin confirmar',
} as const;

const dateFormat = new Intl.DateTimeFormat('es', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'America/Havana',
});

export default async function AuditPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const businessId = params.negocio && UUID.test(params.negocio) ? params.negocio : undefined;
  const productId = params.producto && UUID.test(params.producto) ? params.producto : undefined;
  const outcome =
    params.resultado === 'aplicado' || params.resultado === 'conflicto_descartado'
      ? params.resultado
      : undefined;
  const page = Math.max(1, Number.parseInt(params.pagina ?? '1', 10) || 1);

  const { supabase } = await requireAdmin();
  const [{ rows, total }, businessesResult, products] = await Promise.all([
    listAuditEntries(supabase, { businessId, productId, outcome, page }),
    supabase.from('businesses').select('id, name').order('name'),
    listProducts(supabase),
  ]);
  const businesses = businessesResult.data ?? [];
  const pages = Math.max(1, Math.ceil(total / AUDIT_PAGE_SIZE));

  const link = (target: number) => {
    const query = new URLSearchParams();
    if (businessId) query.set('negocio', businessId);
    if (productId) query.set('producto', productId);
    if (outcome) query.set('resultado', outcome);
    query.set('pagina', String(target));
    return `/auditoria?${query.toString()}`;
  };

  return (
    <>
      <PageHeader
        title="Auditoría"
        description="Cada cambio de stock enviado desde la app de los negocios, incluso los que se descartaron por conflicto."
      />

      <form method="get" className="card form-inline">
        <Field label="Negocio" htmlFor="f-negocio">
          <select id="f-negocio" name="negocio" className="input" defaultValue={businessId ?? ''}>
            <option value="">Todos</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Producto" htmlFor="f-producto">
          <select id="f-producto" name="producto" className="input" defaultValue={productId ?? ''}>
            <option value="">Todos</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
                {p.presentation ? ` (${p.presentation})` : ''}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Resultado" htmlFor="f-resultado">
          <select id="f-resultado" name="resultado" className="input" defaultValue={outcome ?? ''}>
            <option value="">Todos</option>
            <option value="aplicado">{outcomeLabels.aplicado}</option>
            <option value="conflicto_descartado">{outcomeLabels.conflicto_descartado}</option>
          </select>
        </Field>
        <button type="submit" className="btn btn-small">
          Filtrar
        </button>
        <Link href="/auditoria" className="btn btn-secondary btn-small">
          Quitar filtros
        </Link>
      </form>

      {rows.length === 0 ? (
        <EmptyState>No hay cambios registrados con esos filtros.</EmptyState>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Recibido</th>
                <th scope="col">Negocio</th>
                <th scope="col">Producto</th>
                <th scope="col">Cambio</th>
                <th scope="col">Cuenta</th>
                <th scope="col">Resultado</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{dateFormat.format(new Date(row.received_at))}</td>
                  <td>{row.businesses?.name ?? ''}</td>
                  <td>
                    {row.products?.name ?? ''}
                    {row.products?.presentation ? ` (${row.products.presentation})` : ''}
                  </td>
                  <td>
                    {row.old_status ? statusLabels[row.old_status] : 'Sin dato'} a{' '}
                    {statusLabels[row.new_status]}
                  </td>
                  <td>{row.username}</td>
                  <td>
                    <Badge tone={row.outcome === 'aplicado' ? 'ok' : 'warn'}>
                      {outcomeLabels[row.outcome as keyof typeof outcomeLabels] ?? row.outcome}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <nav aria-label="Páginas" className="row">
        {page > 1 ? (
          <Link href={link(page - 1)} className="btn btn-secondary btn-small">
            Anterior
          </Link>
        ) : null}
        <span>
          Página {page} de {pages} ({total} cambios)
        </span>
        {page < pages ? (
          <Link href={link(page + 1)} className="btn btn-secondary btn-small">
            Siguiente
          </Link>
        ) : null}
      </nav>

      <details>
        <summary>Qué significan los estados</summary>
        <StockStatusLegend />
      </details>
    </>
  );
}
