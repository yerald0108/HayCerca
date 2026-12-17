import type { Metadata } from 'next';

import { Badge, EmptyState, PageHeader } from '../../../components/ui';
import { setCategoryActive, setProductActive } from '../../../features/catalog/actions';
import { CategoryForm } from '../../../features/catalog/category-form';
import { ProductForm } from '../../../features/catalog/product-form';
import { listCategories, listProducts } from '../../../features/catalog/queries';
import { ToggleActiveButton } from '../../../features/catalog/toggle-active-button';
import { requireAdmin } from '../../../lib/auth';

export const metadata: Metadata = { title: 'Catálogo - HayCerca' };

export default async function CatalogPage() {
  const { supabase } = await requireAdmin();
  const [categories, products] = await Promise.all([
    listCategories(supabase),
    listProducts(supabase),
  ]);

  const productCategories = categories.filter((c) => c.kind === 'producto');
  const businessCategories = categories.filter((c) => c.kind === 'negocio');
  const activeProductCategories = productCategories.filter((c) => c.active);
  const categoryName = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <>
      <PageHeader
        title="Catálogo"
        description="Productos que se pueden marcar con stock y categorías de negocios y productos. Nada se borra: lo que ya no se use se desactiva."
      />

      <section className="card stack" aria-labelledby="productos">
        <h2 id="productos">Productos</h2>
        {products.length === 0 ? <EmptyState>Todavía no hay productos.</EmptyState> : null}
        {products.map((product) => (
          <div key={product.id} className="card card-muted stack">
            <div className="row">
              <strong>
                {product.name}
                {product.presentation ? ` (${product.presentation})` : ''}
              </strong>
              <span className="muted">{categoryName.get(product.category_id) ?? ''}</span>
              <Badge tone={product.active ? 'ok' : 'muted'}>
                {product.active ? 'Activo' : 'Desactivado'}
              </Badge>
              <ToggleActiveButton
                id={product.id}
                active={product.active}
                action={setProductActive}
                label={product.name}
              />
            </div>
            <details>
              <summary>Editar</summary>
              <ProductForm
                categories={productCategories}
                product={{
                  id: product.id,
                  name: product.name,
                  presentation: product.presentation,
                  categoryId: product.category_id,
                }}
              />
            </details>
          </div>
        ))}
        <h3>Agregar producto</h3>
        {activeProductCategories.length === 0 ? (
          <EmptyState>Crea primero una categoría de producto.</EmptyState>
        ) : (
          <ProductForm categories={activeProductCategories} />
        )}
      </section>

      <CategorySection
        id="categorias-producto"
        title="Categorías de producto"
        kind="producto"
        items={productCategories}
      />
      <CategorySection
        id="categorias-negocio"
        title="Categorías de negocio"
        kind="negocio"
        items={businessCategories}
      />
    </>
  );
}

function CategorySection({
  id,
  title,
  kind,
  items,
}: {
  id: string;
  title: string;
  kind: 'negocio' | 'producto';
  items: { id: string; name: string; active: boolean }[];
}) {
  return (
    <section className="card stack" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {items.length === 0 ? <EmptyState>Todavía no hay categorías.</EmptyState> : null}
      {items.map((category) => (
        <div key={category.id} className="card card-muted stack">
          <div className="row">
            <strong>{category.name}</strong>
            <Badge tone={category.active ? 'ok' : 'muted'}>
              {category.active ? 'Activa' : 'Desactivada'}
            </Badge>
            <ToggleActiveButton
              id={category.id}
              active={category.active}
              action={setCategoryActive}
              label={category.name}
            />
          </div>
          <details>
            <summary>Cambiar nombre</summary>
            <CategoryForm mode="edit" id={category.id} initialName={category.name} />
          </details>
        </div>
      ))}
      <CategoryForm mode="create" kind={kind} />
    </section>
  );
}
