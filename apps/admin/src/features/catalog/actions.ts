'use server';

import { revalidatePath } from 'next/cache';

import { type ActionResult, describeDatabaseError, fail, ok } from '../../lib/action-result';
import { requireAdmin } from '../../lib/auth';
import {
  categoryCreateSchema,
  categoryUpdateSchema,
  productCreateSchema,
  productUpdateSchema,
  setActiveSchema,
} from './schemas';

const INVALID = 'Revisa los datos del formulario.';

function refresh() {
  revalidatePath('/catalogo');
  revalidatePath('/negocios', 'layout');
}

export async function createCategory(input: unknown): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = categoryCreateSchema.safeParse(input);
  if (!parsed.success) return fail(INVALID);

  const { error } = await supabase.from('categories').insert(parsed.data);
  if (error) return fail(describeDatabaseError(error, 'No se pudo crear la categoría.'));
  refresh();
  return ok();
}

export async function updateCategory(input: unknown): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = categoryUpdateSchema.safeParse(input);
  if (!parsed.success) return fail(INVALID);

  const { error } = await supabase
    .from('categories')
    .update({ name: parsed.data.name })
    .eq('id', parsed.data.id);
  if (error) return fail(describeDatabaseError(error, 'No se pudo guardar la categoría.'));
  refresh();
  return ok();
}

export async function setCategoryActive(input: unknown): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = setActiveSchema.safeParse(input);
  if (!parsed.success) return fail(INVALID);

  const { error } = await supabase
    .from('categories')
    .update({ active: parsed.data.active })
    .eq('id', parsed.data.id);
  if (error) return fail(describeDatabaseError(error, 'No se pudo cambiar la categoría.'));
  refresh();
  return ok();
}

export async function createProduct(input: unknown): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = productCreateSchema.safeParse(input);
  if (!parsed.success) return fail(INVALID);

  const { name, presentation, categoryId } = parsed.data;
  const { error } = await supabase
    .from('products')
    .insert({ name, presentation, category_id: categoryId });
  if (error) return fail(describeDatabaseError(error, 'No se pudo crear el producto.'));
  refresh();
  return ok();
}

export async function updateProduct(input: unknown): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = productUpdateSchema.safeParse(input);
  if (!parsed.success) return fail(INVALID);

  const { id, name, presentation, categoryId } = parsed.data;
  const { error } = await supabase
    .from('products')
    .update({ name, presentation, category_id: categoryId })
    .eq('id', id);
  if (error) return fail(describeDatabaseError(error, 'No se pudo guardar el producto.'));
  refresh();
  return ok();
}

export async function setProductActive(input: unknown): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = setActiveSchema.safeParse(input);
  if (!parsed.success) return fail(INVALID);

  const { error } = await supabase
    .from('products')
    .update({ active: parsed.data.active })
    .eq('id', parsed.data.id);
  if (error) return fail(describeDatabaseError(error, 'No se pudo cambiar el producto.'));
  refresh();
  return ok();
}
