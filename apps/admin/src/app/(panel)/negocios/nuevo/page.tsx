import type { Metadata } from 'next';

import { EmptyState, PageHeader } from '../../../../components/ui';
import { BusinessForm } from '../../../../features/businesses/business-form';
import { listCategories } from '../../../../features/catalog/queries';
import { requireAdmin } from '../../../../lib/auth';

export const metadata: Metadata = { title: 'Nuevo negocio - HayCerca' };

export default async function NewBusinessPage() {
  const { supabase } = await requireAdmin();
  const categories = (await listCategories(supabase)).filter(
    (c) => c.kind === 'negocio' && c.active,
  );

  return (
    <>
      <PageHeader
        title="Nuevo negocio"
        description="Después de crearlo podrás asignarle productos y una cuenta de dueño."
      />
      <div className="card">
        {categories.length === 0 ? (
          <EmptyState>Crea primero una categoría de negocio en el Catálogo.</EmptyState>
        ) : (
          <BusinessForm categories={categories} />
        )}
      </div>
    </>
  );
}
