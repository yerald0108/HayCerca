import type { AdminSessionClient } from '../../lib/supabase/server';

export type VerificationFilter = 'pendiente' | 'verificado' | 'suspendido';

export async function listBusinesses(supabase: AdminSessionClient, filter?: VerificationFilter) {
  let query = supabase
    .from('businesses')
    .select('id, name, verification, last_stock_update_at, categories(name)')
    .order('name');
  if (filter) query = query.eq('verification', filter);
  const { data, error } = await query;
  if (error) throw new Error('No se pudieron cargar los negocios.');
  return data;
}

export async function getBusiness(supabase: AdminSessionClient, id: string) {
  const { data, error } = await supabase
    .from('businesses')
    .select(
      'id, name, category_id, address, latitude, longitude, phone, whatsapp, verification, last_stock_update_at',
    )
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error('No se pudo cargar el negocio.');
  return data;
}

export async function listBusinessProductIds(supabase: AdminSessionClient, businessId: string) {
  const { data, error } = await supabase
    .from('business_products')
    .select('product_id')
    .eq('business_id', businessId);
  if (error) throw new Error('No se pudieron cargar los productos del negocio.');
  return data.map((row) => row.product_id);
}

export async function listBusinessOwners(supabase: AdminSessionClient, businessId: string) {
  const { data, error } = await supabase
    .from('owner_profiles')
    .select('user_id, role, active')
    .eq('business_id', businessId);
  if (error) throw new Error('No se pudieron cargar las cuentas del negocio.');
  return data;
}
