import { ChevronRight, Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { Badge, EmptyState, PageHeader, type Tone } from '../../../components/ui';
import { type VerificationFilter, listBusinesses } from '../../../features/businesses/queries';
import { verificationLabels, verificationValues } from '../../../features/businesses/schemas';
import { formatAge } from '../../../features/freshness/freshness';
import { requireAdmin } from '../../../lib/auth';

export const metadata: Metadata = { title: 'Negocios - HayCerca' };

const tones: Record<VerificationFilter, Tone> = {
  pendiente: 'info',
  verificado: 'ok',
  suspendido: 'danger',
};

export default async function BusinessesPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>;
}) {
  const { estado } = await searchParams;
  const filter = verificationValues.find((value) => value === estado);
  const { supabase } = await requireAdmin();
  const businesses = await listBusinesses(supabase, filter);
  const now = new Date();

  return (
    <>
      <PageHeader
        title="Negocios"
        description="Cada negocio empieza como pendiente y no aparece en la app hasta que lo verifiques."
        actions={
          <Link href="/negocios/nuevo" className="btn">
            <Plus size={20} aria-hidden />
            Nuevo negocio
          </Link>
        }
      />

      <nav aria-label="Filtrar por estado" className="row">
        <Link
          href="/negocios"
          className="btn btn-secondary btn-small"
          aria-current={filter ? undefined : 'page'}
        >
          Todos
        </Link>
        {verificationValues.map((value) => (
          <Link
            key={value}
            href={`/negocios?estado=${value}`}
            className="btn btn-secondary btn-small"
            aria-current={filter === value ? 'page' : undefined}
          >
            {verificationLabels[value]}
          </Link>
        ))}
      </nav>

      {businesses.length === 0 ? (
        <EmptyState>No hay negocios{filter ? ' con ese estado' : ' todavía'}.</EmptyState>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Negocio</th>
                <th scope="col">Categoría</th>
                <th scope="col">Estado</th>
                <th scope="col">Última confirmación</th>
                <th scope="col">
                  <span className="sr-only">Abrir</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {businesses.map((business) => (
                <tr key={business.id}>
                  <td>{business.name}</td>
                  <td>{business.categories?.name ?? ''}</td>
                  <td>
                    <Badge tone={tones[business.verification]}>
                      {verificationLabels[business.verification]}
                    </Badge>
                  </td>
                  <td>{formatAge(business.last_stock_update_at, now)}</td>
                  <td>
                    <Link href={`/negocios/${business.id}`} aria-label={`Abrir ${business.name}`}>
                      Abrir <ChevronRight size={16} aria-hidden />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
