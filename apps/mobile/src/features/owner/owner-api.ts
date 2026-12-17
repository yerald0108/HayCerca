import { type StockChange, type SyncResponse, stockStatusSchema } from '@haycerca/shared';
import { applyStockChanges } from '@haycerca/shared/supabase';
import type { HayCercaClient } from '@haycerca/shared/supabase';
import { z } from 'zod';

import type { OwnerState, SnapshotProduct } from './types';

/** Lo que la app necesita del servidor; en las pruebas se reemplaza por una versión falsa. */
export type OwnerApi = {
  applyChanges(changes: StockChange[]): Promise<SyncResponse>;
  fetchState(): Promise<OwnerState>;
};

const productRowSchema = z.object({
  product_id: z.string(),
  status: stockStatusSchema,
  confirmed_at: z.string().nullable(),
  products: z
    .object({
      name: z.string(),
      presentation: z.string().nullable(),
      sort_order: z.number(),
      active: z.boolean(),
    })
    .nullable(),
});

/** Convierte las filas del servidor en productos; descarta los dados de baja o ilegibles. */
export function parseProductRows(rows: unknown): SnapshotProduct[] {
  const parsed = z.array(productRowSchema).safeParse(rows);
  if (!parsed.success) throw new Error('Respuesta inesperada del servidor');
  const products: SnapshotProduct[] = [];
  for (const row of parsed.data) {
    if (!row.products || !row.products.active) continue;
    products.push({
      productId: row.product_id,
      name: row.products.name,
      presentation: row.products.presentation,
      sortOrder: row.products.sort_order,
      status: row.status,
      confirmedAt: row.confirmed_at,
    });
  }
  return products;
}

export function createSupabaseOwnerApi(client: HayCercaClient): OwnerApi {
  return {
    applyChanges: (changes) => applyStockChanges(client, changes),

    async fetchState() {
      const profile = await client
        .from('owner_profiles')
        .select('business_id, active')
        .maybeSingle();
      if (profile.error) throw profile.error;
      if (!profile.data) return { kind: 'sin_cuenta' };
      if (!profile.data.active) return { kind: 'cuenta_inactiva' };

      const business = await client
        .from('businesses')
        .select('id, name, verification')
        .eq('id', profile.data.business_id)
        .maybeSingle();
      if (business.error) throw business.error;
      if (!business.data) return { kind: 'cuenta_inactiva' };
      if (business.data.verification !== 'verificado') {
        return { kind: 'negocio_no_verificado', businessName: business.data.name };
      }

      const rows = await client
        .from('business_products')
        .select(
          'product_id, status, confirmed_at, products(name, presentation, sort_order, active)',
        )
        .eq('business_id', business.data.id);
      if (rows.error) throw rows.error;

      return {
        kind: 'ok',
        snapshot: {
          businessId: business.data.id,
          businessName: business.data.name,
          verification: business.data.verification,
          products: parseProductRows(rows.data),
        },
      };
    },
  };
}
