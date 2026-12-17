import type { Database } from '@haycerca/shared/supabase';
import { createClient } from '@supabase/supabase-js';

import { getSupabaseConfig, getSupabaseSecretKey } from '../env';

/**
 * Cliente con la clave secreta: salta las políticas RLS. Solo para crear y administrar
 * cuentas de dueños desde acciones del servidor. Nunca importarlo desde un componente cliente.
 */
export function createServiceClient() {
  const { url } = getSupabaseConfig();
  return createClient<Database>(url, getSupabaseSecretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
