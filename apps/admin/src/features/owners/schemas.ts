import { ownerUsernameSchema } from '@haycerca/shared';
import { z } from 'zod';

export const ownerRoles = ['dueno', 'empleado'] as const;
export const ownerRoleLabels: Record<(typeof ownerRoles)[number], string> = {
  dueno: 'Dueño',
  empleado: 'Empleado',
};

export const createOwnerSchema = z.object({
  businessId: z.uuid('Elige un negocio'),
  username: ownerUsernameSchema,
  role: z.enum(ownerRoles),
});
export type CreateOwnerInput = z.input<typeof createOwnerSchema>;
export type CreateOwnerValues = z.output<typeof createOwnerSchema>;

export const setOwnerActiveSchema = z.object({ userId: z.uuid(), active: z.boolean() });
export const resetPasswordSchema = z.object({ userId: z.uuid() });
