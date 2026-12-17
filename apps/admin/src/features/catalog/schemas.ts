import { z } from 'zod';

const name = (max: number) =>
  z.string().trim().min(1, 'Escribe un nombre').max(max, `Máximo ${max} caracteres`);

export const categoryKindSchema = z.enum(['negocio', 'producto']);

export const categoryCreateSchema = z.object({
  kind: categoryKindSchema,
  name: name(80),
});
export type CategoryCreateValues = z.infer<typeof categoryCreateSchema>;

export const categoryUpdateSchema = z.object({
  id: z.uuid(),
  name: name(80),
});
export type CategoryUpdateValues = z.infer<typeof categoryUpdateSchema>;

const productFields = {
  name: name(120),
  presentation: z
    .string()
    .trim()
    .max(80, 'Máximo 80 caracteres')
    .transform((value) => (value === '' ? null : value)),
  categoryId: z.uuid('Elige una categoría'),
};

export const productCreateSchema = z.object(productFields);
export type ProductFormInput = z.input<typeof productCreateSchema>;
export type ProductCreateValues = z.output<typeof productCreateSchema>;

export const productUpdateSchema = z.object({ id: z.uuid(), ...productFields });
export type ProductUpdateInput = z.input<typeof productUpdateSchema>;

export const setActiveSchema = z.object({ id: z.uuid(), active: z.boolean() });
