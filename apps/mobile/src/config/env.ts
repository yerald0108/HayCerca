import { type SupabaseConfig, supabaseConfigSchema } from '@haycerca/shared/supabase';

/**
 * Solo se leen valores públicos (URL y clave publicable). La clave secreta del servidor
 * nunca entra en la app: cualquiera podría extraerla del APK.
 */
export function parseSupabaseConfig(raw: {
  url: string | undefined;
  publishableKey: string | undefined;
}): SupabaseConfig {
  const result = supabaseConfigSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(
      'Falta la configuración de Supabase. Define EXPO_PUBLIC_SUPABASE_URL y ' +
        'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (ver apps/mobile/.env.example).',
    );
  }
  return result.data;
}

/** Expo solo reemplaza las variables EXPO_PUBLIC_* si se escriben con acceso directo. */
export function getSupabaseConfig(): SupabaseConfig {
  return parseSupabaseConfig({
    url: process.env.EXPO_PUBLIC_SUPABASE_URL,
    publishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
}
