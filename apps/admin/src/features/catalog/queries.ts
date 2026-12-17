import type { AdminSessionClient } from '../../lib/supabase/server';

export async function listCategories(supabase: AdminSessionClient) {
  const { data, error } = await supabase
    .from('categories')
    .select('id, kind, name, active, sort_order')
    .order('sort_order')
    .order('name');
  if (error) throw new Error('No se pudieron cargar las categorías.');
  return data;
}

export async function listProducts(supabase: AdminSessionClient) {
  const { data, error } = await supabase
    .from('products')
    .select('id, name, presentation, category_id, active, sort_order')
    .order('sort_order')
    .order('name');
  if (error) throw new Error('No se pudieron cargar los productos.');
  return data;
}

export type CategoryRow = Awaited<ReturnType<typeof listCategories>>[number];
export type ProductRow = Awaited<ReturnType<typeof listProducts>>[number];
