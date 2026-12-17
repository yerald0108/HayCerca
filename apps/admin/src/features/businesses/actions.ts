'use server';

import { revalidatePath } from 'next/cache';

import { type ActionResult, describeDatabaseError, fail, ok } from '../../lib/action-result';
import { type AdminContext, requireAdmin } from '../../lib/auth';
import { parseCoordinates } from './coordinates';
import {
  businessProductsSchema,
  businessSchema,
  businessUpdateSchema,
  verificationSchema,
} from './schemas';
import { verificationBlockers } from './verification';

const INVALID = 'Revisa los datos del formulario.';

function refresh(businessId?: string) {
  revalidatePath('/negocios');
  revalidatePath('/');
  if (businessId) revalidatePath(`/negocios/${businessId}`);
}

export async function createBusiness(input: unknown): Promise<ActionResult<{ id: string }>> {
  const { supabase } = await requireAdmin();
  const parsed = businessSchema.safeParse(input);
  const coordinates = parsed.success ? parseCoordinates(parsed.data.coordinates) : null;
  if (!parsed.success || !coordinates) return fail(INVALID);

  const { name, categoryId, address, phone, whatsapp } = parsed.data;
  const { data, error } = await supabase
    .from('businesses')
    .insert({
      name,
      category_id: categoryId,
      address,
      phone,
      whatsapp,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
    })
    .select('id')
    .single();
  if (error || !data)
    return fail(describeDatabaseError(error ?? {}, 'No se pudo crear el negocio.'));
  refresh();
  return ok({ id: data.id });
}

export async function updateBusiness(input: unknown): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = businessUpdateSchema.safeParse(input);
  const coordinates = parsed.success ? parseCoordinates(parsed.data.coordinates) : null;
  if (!parsed.success || !coordinates) return fail(INVALID);

  const { id, name, categoryId, address, phone, whatsapp } = parsed.data;
  const { error } = await supabase
    .from('businesses')
    .update({
      name,
      category_id: categoryId,
      address,
      phone,
      whatsapp,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);
  if (error) return fail(describeDatabaseError(error, 'No se pudo guardar el negocio.'));
  refresh(id);
  return ok();
}

/** Deja asignados exactamente los productos indicados. Los nuevos empiezan "sin confirmar". */
export async function setBusinessProducts(input: unknown): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = businessProductsSchema.safeParse(input);
  if (!parsed.success) return fail(INVALID);

  const { businessId } = parsed.data;
  const wanted = new Set(parsed.data.productIds);

  const { data: current, error: readError } = await supabase
    .from('business_products')
    .select('product_id')
    .eq('business_id', businessId);
  if (readError) return fail('No se pudieron leer los productos del negocio.');

  const currentIds = new Set(current.map((row) => row.product_id));
  const toAdd = [...wanted].filter((id) => !currentIds.has(id));
  const toRemove = [...currentIds].filter((id) => !wanted.has(id));

  if (toAdd.length > 0) {
    const { error } = await supabase
      .from('business_products')
      .insert(toAdd.map((productId) => ({ business_id: businessId, product_id: productId })));
    if (error) return fail(describeDatabaseError(error, 'No se pudieron asignar los productos.'));
  }
  if (toRemove.length > 0) {
    const { error } = await supabase
      .from('business_products')
      .delete()
      .eq('business_id', businessId)
      .in('product_id', toRemove);
    if (error) return fail(describeDatabaseError(error, 'No se pudieron quitar los productos.'));
  }
  refresh(businessId);
  return ok();
}

async function readiness(context: AdminContext, businessId: string) {
  const { supabase } = context;
  const [business, products, owners] = await Promise.all([
    supabase
      .from('businesses')
      .select('category_id, latitude, longitude')
      .eq('id', businessId)
      .maybeSingle(),
    supabase
      .from('business_products')
      .select('product_id', { count: 'exact', head: true })
      .eq('business_id', businessId),
    supabase
      .from('owner_profiles')
      .select('user_id', { count: 'exact', head: true })
      .eq('business_id', businessId)
      .eq('active', true),
  ]);
  if (business.error || !business.data || products.error || owners.error) return null;
  return verificationBlockers({
    hasCategory: Boolean(business.data.category_id),
    hasCoordinates:
      Number.isFinite(business.data.latitude) && Number.isFinite(business.data.longitude),
    productCount: products.count ?? 0,
    activeOwnerCount: owners.count ?? 0,
  });
}

export async function setVerification(input: unknown): Promise<ActionResult> {
  const context = await requireAdmin();
  const parsed = verificationSchema.safeParse(input);
  if (!parsed.success) return fail(INVALID);

  if (parsed.data.verification === 'verificado') {
    const blockers = await readiness(context, parsed.data.id);
    if (!blockers) return fail('No se pudo comprobar si el negocio está completo.');
    if (blockers.length > 0) {
      return fail(`Todavía no se puede verificar. Falta: ${blockers.join('; ').toLowerCase()}.`);
    }
  }

  const { error } = await context.supabase
    .from('businesses')
    .update({ verification: parsed.data.verification, updated_at: new Date().toISOString() })
    .eq('id', parsed.data.id);
  if (error) return fail(describeDatabaseError(error, 'No se pudo cambiar el estado.'));
  refresh(parsed.data.id);
  return ok();
}
