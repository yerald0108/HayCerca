import { emailToUsername } from '@haycerca/shared';

import type { AdminSessionClient } from '../../lib/supabase/server';
import { createServiceClient } from '../../lib/supabase/service';

export const AUDIT_PAGE_SIZE = 50;

export type AuditFilters = {
  businessId?: string;
  productId?: string;
  outcome?: 'aplicado' | 'conflicto_descartado';
  page: number;
};

export const outcomeLabels = {
  aplicado: 'Aplicado',
  conflicto_descartado: 'Descartado por conflicto',
} as const;

export async function listAuditEntries(supabase: AdminSessionClient, filters: AuditFilters) {
  const from = (filters.page - 1) * AUDIT_PAGE_SIZE;
  let query = supabase
    .from('stock_changes')
    .select(
      'id, user_id, old_status, new_status, outcome, device_changed_at, effective_changed_at, received_at, businesses(name), products(name, presentation)',
      { count: 'exact' },
    )
    .order('received_at', { ascending: false })
    .order('id', { ascending: false })
    .range(from, from + AUDIT_PAGE_SIZE - 1);
  if (filters.businessId) query = query.eq('business_id', filters.businessId);
  if (filters.productId) query = query.eq('product_id', filters.productId);
  if (filters.outcome) query = query.eq('outcome', filters.outcome);

  const { data, error, count } = await query;
  if (error) throw new Error('No se pudo cargar la auditoría.');

  const userIds = [
    ...new Set(data.map((row) => row.user_id).filter((id): id is string => Boolean(id))),
  ];
  const usernames = new Map<string, string>();
  if (userIds.length > 0) {
    const service = createServiceClient();
    await Promise.all(
      userIds.map(async (id) => {
        const { data: user } = await service.auth.admin.getUserById(id);
        usernames.set(id, emailToUsername(user.user?.email ?? '') ?? '');
      }),
    );
  }

  return {
    total: count ?? 0,
    rows: data.map((row) => ({
      ...row,
      username: row.user_id ? (usernames.get(row.user_id) ?? '') : '',
    })),
  };
}
