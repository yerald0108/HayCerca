import { ownerUsernameSchema } from '@haycerca/shared';
import { z } from 'zod';

export const loginSchema = z.object({
  username: ownerUsernameSchema,
  password: z.string().min(1, 'Escribe tu contraseña'),
});

export type LoginInput = z.input<typeof loginSchema>;
export type LoginValues = z.output<typeof loginSchema>;
