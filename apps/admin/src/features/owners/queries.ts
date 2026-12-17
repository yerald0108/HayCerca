import { emailToUsername } from '@haycerca/shared';

import type { AdminSessionClient } from '../../lib/supabase/server';
import { createServiceClient } from '../../lib/supabase/service';

export type OwnerRow = {
  userId: string;
  username: string;
  role: 'dueno' | 'empleado';
  active: boolean;
  businessId: string;
  businessName: string;
};

/** Cuentas de dueños con su usuario (se lee de Auth con la llave de servicio, solo en el servidor). */
export async function listOwners(supabase: AdminSessionClient): Promise<OwnerRow[]> {
  const { data, error } = await supabase
    .from('owner_profiles')
    .select('user_id, role, active, business_id, businesses(name)')
    .order('created_at', { ascending: false });
  if (error) throw new Error('No se pudieron cargar las cuentas.');

  const service = createServiceClient();
  return Promise.all(
    data.map(async (row) => {
      const { data: user } = await service.auth.admin.getUserById(row.user_id);
      return {
        userId: row.user_id,
        username: emailToUsername(user.user?.email ?? '') ?? '(sin usuario)',
        role: row.role,
        active: row.active,
        businessId: row.business_id,
        businessName: row.businesses?.name ?? '',
      };
    }),
  );
}
