import {
  type SupabaseClient,
  type SupabaseClientOptions,
  createClient,
} from '@supabase/supabase-js';
import { z } from 'zod';

import type { Database } from './database.types';

export type HayCercaClient = SupabaseClient<Database>;

/** La clave publicable es pública por diseño: la seguridad la dan las políticas RLS. */
export const supabaseConfigSchema = z.object({
  url: z.url(),
  publishableKey: z.string().min(1),
});
export type SupabaseConfig = z.infer<typeof supabaseConfigSchema>;

/**
 * Cliente compartido por la app y el panel. Cada plataforma pasa sus propias `options`
 * (por ejemplo, dónde guardar la sesión en el teléfono).
 */
export function createHayCercaClient(
  config: SupabaseConfig,
  options?: SupabaseClientOptions<'public'>,
): HayCercaClient {
  const { url, publishableKey } = supabaseConfigSchema.parse(config);
  return createClient<Database>(url, publishableKey, options);
}
