import { redirect } from 'next/navigation';

import { type AdminSessionClient, createSessionClient } from './supabase/server';

export type AdminContext = {
  supabase: AdminSessionClient;
  userId: string;
  email: string;
};

/** Devuelve la cuenta con sesión solo si es administradora; si no, null. */
export async function getAdminContext(): Promise<AdminContext | null> {
  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();
  if (!data) return null;

  return { supabase, userId: user.id, email: user.email ?? '' };
}

/** Guardia de servidor: cualquier pantalla o acción del panel pasa por aquí. */
export async function requireAdmin(): Promise<AdminContext> {
  const context = await getAdminContext();
  if (!context) redirect('/entrar');
  return context;
}
