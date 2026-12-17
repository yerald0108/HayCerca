import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Badge, EmptyState, PageHeader, type Tone } from '../../../../components/ui';
import { BusinessForm } from '../../../../features/businesses/business-form';
import { BusinessProductsForm } from '../../../../features/businesses/business-products-form';
import { formatCoordinates } from '../../../../features/businesses/coordinates';
import {
  getBusiness,
  listBusinessOwners,
  listBusinessProductIds,
} from '../../../../features/businesses/queries';
import { verificationLabels } from '../../../../features/businesses/schemas';
import { VerificationControls } from '../../../../features/businesses/verification-controls';
import { verificationBlockers } from '../../../../features/businesses/verification';
import { listCategories, listProducts } from '../../../../features/catalog/queries';
import { formatAge } from '../../../../features/freshness/freshness';
import { requireAdmin } from '../../../../lib/auth';

export const metadata: Metadata = { title: 'Negocio - HayCerca' };

const tones: Record<string, Tone> = { pendiente: 'info', verificado: 'ok', suspendido: 'danger' };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function BusinessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const { supabase } = await requireAdmin();
  const business = await getBusiness(supabase, id);
  if (!business) notFound();

  const [categories, products, assignedIds, owners] = await Promise.all([
    listCategories(supabase),
    listProducts(supabase),
    listBusinessProductIds(supabase, id),
    listBusinessOwners(supabase, id),
  ]);

  const businessCategories = categories.filter(
    (c) => c.kind === 'negocio' && (c.active || c.id === business.category_id),
  );
  const productCategoryName = new Map(categories.map((c) => [c.id, c.name]));
  const assigned = new Set(assignedIds);
  const selectableProducts = products
    .filter((p) => p.active || assigned.has(p.id))
    .map((p) => ({
      id: p.id,
      active: p.active,
      label: `${p.name}${p.presentation ? ` (${p.presentation})` : ''}`,
    }));

  const blockers = verificationBlockers({
    hasCategory: Boolean(business.category_id),
    hasCoordinates: Number.isFinite(business.latitude) && Number.isFinite(business.longitude),
    productCount: assignedIds.length,
    activeOwnerCount: owners.filter((o) => o.active).length,
  });

  return (
    <>
      <PageHeader
        title={business.name}
        description={`${productCategoryName.get(business.category_id) ?? ''} - Última confirmación: ${formatAge(business.last_stock_update_at, new Date())}`}
        actions={
          <Badge tone={tones[business.verification] ?? 'muted'}>
            {verificationLabels[business.verification]}
          </Badge>
        }
      />
      <p>
        <Link href="/negocios">Volver a negocios</Link>
      </p>

      <section className="card stack" aria-labelledby="estado">
        <h2 id="estado">Estado en la app</h2>
        <VerificationControls
          businessId={business.id}
          current={business.verification}
          blockers={business.verification === 'verificado' ? [] : blockers}
        />
      </section>

      <section className="card stack" aria-labelledby="datos">
        <h2 id="datos">Datos del negocio</h2>
        <BusinessForm
          categories={businessCategories}
          business={{
            id: business.id,
            name: business.name,
            categoryId: business.category_id,
            address: business.address ?? '',
            coordinates: formatCoordinates(business.latitude, business.longitude),
            phone: business.phone ?? '',
            whatsapp: business.whatsapp ?? '',
          }}
        />
      </section>

      <section className="card stack" aria-labelledby="productos">
        <h2 id="productos">Productos que vende</h2>
        {selectableProducts.length === 0 ? (
          <EmptyState>No hay productos en el catálogo.</EmptyState>
        ) : (
          <BusinessProductsForm
            businessId={business.id}
            products={selectableProducts}
            assignedIds={assignedIds}
          />
        )}
      </section>

      <section className="card stack" aria-labelledby="duenos">
        <h2 id="duenos">Cuentas de dueño</h2>
        <p>
          {owners.length === 0
            ? 'Este negocio todavía no tiene cuentas.'
            : `${owners.filter((o) => o.active).length} activa(s) de ${owners.length}.`}{' '}
          <Link href="/duenos">Gestionar cuentas</Link>
        </p>
      </section>
    </>
  );
}
