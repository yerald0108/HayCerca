'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Save } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Alert, Field } from '../../components/ui';
import { createProduct, updateProduct } from './actions';
import { type ProductCreateValues, type ProductFormInput, productCreateSchema } from './schemas';

type CategoryOption = { id: string; name: string };

type Props = {
  categories: CategoryOption[];
  product?: { id: string; name: string; presentation: string | null; categoryId: string };
};

export function ProductForm({ categories, product }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormInput, unknown, ProductCreateValues>({
    resolver: zodResolver(productCreateSchema),
    defaultValues: {
      name: product?.name ?? '',
      presentation: product?.presentation ?? '',
      categoryId: product?.categoryId ?? categories[0]?.id ?? '',
    },
  });
  const prefix = product ? `prod-${product.id}` : 'prod-new';

  async function onSubmit(values: ProductCreateValues) {
    setError(null);
    setSaved(false);
    const result = product
      ? await updateProduct({ id: product.id, ...values })
      : await createProduct(values);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (product) setSaved(true);
    else reset({ name: '', presentation: '', categoryId: values.categoryId });
  }

  return (
    <form className="form-inline" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Field label="Producto" htmlFor={`${prefix}-name`} error={errors.name?.message}>
        <input id={`${prefix}-name`} className="input" {...register('name')} />
      </Field>
      <Field
        label="Presentación (opcional)"
        htmlFor={`${prefix}-presentation`}
        hint="Por ejemplo: 1 kg, lata, paquete"
        error={errors.presentation?.message}
      >
        <input id={`${prefix}-presentation`} className="input" {...register('presentation')} />
      </Field>
      <Field label="Categoría" htmlFor={`${prefix}-category`} error={errors.categoryId?.message}>
        <select id={`${prefix}-category`} className="input" {...register('categoryId')}>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </Field>
      <button type="submit" className="btn btn-small" disabled={isSubmitting}>
        {product ? <Save size={16} aria-hidden /> : <Plus size={16} aria-hidden />}
        {product ? 'Guardar' : 'Agregar producto'}
      </button>
      {error ? <Alert kind="error">{error}</Alert> : null}
      {saved ? <Alert kind="success">Guardado.</Alert> : null}
    </form>
  );
}
