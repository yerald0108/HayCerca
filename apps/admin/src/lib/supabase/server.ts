import type { Database } from '@haycerca/shared/supabase';
import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

import { getSupabaseConfig } from '../env';

export type AdminSessionClient = SupabaseClient<Database>;

/** Cliente con la sesión del administrador (cookies). Las políticas RLS se aplican a su cuenta. */
export async function createSessionClient(): Promise<AdminSessionClient> {
  const { url, publishableKey } = getSupabaseConfig();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Desde un componente de servidor no se pueden escribir cookies; el proxy ya
          // renueva la sesión en cada petición, así que se ignora.
        }
      },
    },
  });
}
