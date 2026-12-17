import { z } from 'zod';

const supabaseConfigSchema = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

const secretKeySchema = z.object({
  SUPABASE_SECRET_KEY: z.string().min(1),
});

function readEnv<T extends z.ZodType>(schema: T, source: Record<string, string | undefined>) {
  const result = schema.safeParse(source);
  if (!result.success) {
    const names = [...new Set(result.error.issues.map((issue) => String(issue.path[0])))];
    throw new Error(
      `Falta configurar o es inválida la variable de entorno: ${names.join(', ')}. ` +
        'Revisa apps/admin/.env.local (ver .env.example).',
    );
  }
  return result.data as z.infer<T>;
}

/** Variables de solo servidor: ninguna lleva el prefijo NEXT_PUBLIC_, así que no llegan al navegador. */
export function getSupabaseConfig() {
  const env = readEnv(supabaseConfigSchema, process.env);
  return { url: env.SUPABASE_URL, publishableKey: env.SUPABASE_PUBLISHABLE_KEY };
}

export function getSupabaseSecretKey() {
  return readEnv(secretKeySchema, process.env).SUPABASE_SECRET_KEY;
}
