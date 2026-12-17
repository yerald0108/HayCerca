'use server';

import { redirect } from 'next/navigation';

import { type ActionResult, fail, ok } from '../../lib/action-result';
import { createSessionClient } from '../../lib/supabase/server';
import { loginSchema } from './schemas';

export async function signIn(input: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return fail('Revisa el correo y la contraseña.');

  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) return fail('Correo o contraseña incorrectos.');

  const { data: admin } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', data.user.id)
    .maybeSingle();

  if (!admin) {
    await supabase.auth.signOut();
    return fail('Esta cuenta no tiene acceso al panel de administración.');
  }

  return ok();
}

export async function signOut(): Promise<void> {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect('/entrar');
}
