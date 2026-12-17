'use server';

import { emailToUsername, usernameToEmail } from '@haycerca/shared';
import { revalidatePath } from 'next/cache';

import { type ActionResult, describeDatabaseError, fail, ok } from '../../lib/action-result';
import { requireAdmin } from '../../lib/auth';
import { createServiceClient } from '../../lib/supabase/service';
import { generatePassword } from './password';
import { createOwnerSchema, resetPasswordSchema, setOwnerActiveSchema } from './schemas';

const INVALID = 'Revisa los datos del formulario.';

export type Credentials = { username: string; password: string };

function refresh() {
  revalidatePath('/duenos');
  revalidatePath('/negocios', 'layout');
}

/**
 * Crea la cuenta de acceso y su perfil de dueño. Si el perfil falla, borra la cuenta recién
 * creada para no dejar usuarios sueltos. La contraseña se devuelve una sola vez.
 */
export async function createOwner(input: unknown): Promise<ActionResult<Credentials>> {
  const { supabase } = await requireAdmin();
  const parsed = createOwnerSchema.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? INVALID);

  const { businessId, username, role } = parsed.data;
  const password = generatePassword();
  const service = createServiceClient();

  const { data: created, error: createError } = await service.auth.admin.createUser({
    email: usernameToEmail(username),
    password,
    email_confirm: true,
  });
  if (createError || !created.user) {
    const taken = createError?.code === 'email_exists' || createError?.status === 422;
    return fail(
      taken
        ? 'Ese nombre de usuario ya existe. Elige otro.'
        : 'No se pudo crear la cuenta. Inténtalo de nuevo.',
    );
  }

  const { error: profileError } = await supabase
    .from('owner_profiles')
    .insert({ user_id: created.user.id, business_id: businessId, role });
  if (profileError) {
    await service.auth.admin.deleteUser(created.user.id);
    return fail(describeDatabaseError(profileError, 'No se pudo asociar la cuenta al negocio.'));
  }

  refresh();
  return ok({ username, password });
}

export async function setOwnerActive(input: unknown): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = setOwnerActiveSchema.safeParse(input);
  if (!parsed.success) return fail(INVALID);

  const { error } = await supabase
    .from('owner_profiles')
    .update({ active: parsed.data.active })
    .eq('user_id', parsed.data.userId);
  if (error) return fail(describeDatabaseError(error, 'No se pudo cambiar la cuenta.'));
  refresh();
  return ok();
}

export async function resetOwnerPassword(input: unknown): Promise<ActionResult<Credentials>> {
  const { supabase } = await requireAdmin();
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return fail(INVALID);

  // Solo se puede cambiar la contraseña de cuentas que son de dueños, nunca de otras.
  const { data: profile } = await supabase
    .from('owner_profiles')
    .select('user_id')
    .eq('user_id', parsed.data.userId)
    .maybeSingle();
  if (!profile) return fail('Esa cuenta no es de un dueño.');

  const service = createServiceClient();
  const password = generatePassword();
  const { data, error } = await service.auth.admin.updateUserById(parsed.data.userId, { password });
  if (error || !data.user) return fail('No se pudo cambiar la contraseña.');

  return ok({ username: emailToUsername(data.user.email ?? '') ?? '', password });
}
