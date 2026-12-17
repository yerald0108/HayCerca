import { z } from 'zod';

import { parseCoordinates } from './coordinates';

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Máximo ${max} caracteres`)
    .transform((value) => (value === '' ? null : value));

export const businessSchema = z.object({
  name: z.string().trim().min(1, 'Escribe el nombre').max(120, 'Máximo 120 caracteres'),
  categoryId: z.uuid('Elige una categoría'),
  address: optionalText(300),
  coordinates: z
    .string()
    .trim()
    .refine((value) => parseCoordinates(value) !== null, {
      message: 'Escríbelas como las copia Google Maps, por ejemplo: 23.0123, -82.4012',
    }),
  phone: optionalText(30),
  whatsapp: optionalText(30),
});
export type BusinessFormInput = z.input<typeof businessSchema>;
export type BusinessValues = z.output<typeof businessSchema>;

export const businessUpdateSchema = businessSchema.extend({ id: z.uuid() });

export const verificationValues = ['pendiente', 'verificado', 'suspendido'] as const;
export const verificationSchema = z.object({
  id: z.uuid(),
  verification: z.enum(verificationValues),
});

export const businessProductsSchema = z.object({
  businessId: z.uuid(),
  productIds: z.array(z.uuid()),
});

export const verificationLabels: Record<(typeof verificationValues)[number], string> = {
  pendiente: 'Pendiente',
  verificado: 'Verificado',
  suspendido: 'Suspendido',
};
