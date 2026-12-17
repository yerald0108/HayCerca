import type { HayCercaClient } from '@haycerca/shared/supabase';

import type { AuthApi } from './session-store';

export function createSupabaseAuthApi(getClient: () => HayCercaClient): AuthApi {
  return {
    async signIn(email, password) {
      const { data, error } = await getClient().auth.signInWithPassword({ email, password });
      if (error) throw error;
      return { userId: data.user.id };
    },
    async signOut() {
      try {
        // "local" borra la sesión de este teléfono antes de avisar al servidor: no necesita internet.
        await getClient().auth.signOut({ scope: 'local' });
      } catch {
        // Si no se pudo avisar al servidor, la sesión local ya se borró.
      }
    },
  };
}
