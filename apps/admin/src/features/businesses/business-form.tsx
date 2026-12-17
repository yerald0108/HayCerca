'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Alert, Field } from '../../components/ui';
import { createBusiness, updateBusiness } from './actions';
import { isInsideBoyeros, parseCoordinates } from './coordinates';
import { type BusinessFormInput, type BusinessValues, businessSchema } from './schemas';

type Props = {
  categories: { id: string; name: string }[];
  business?: { id: string } & BusinessFormInput;
};

export function BusinessForm({ categories, business }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<BusinessFormInput, unknown, BusinessValues>({
    resolver: zodResolver(businessSchema),
    defaultValues: {
      name: business?.name ?? '',
      categoryId: business?.categoryId ?? categories[0]?.id ?? '',
      address: business?.address ?? '',
      coordinates: business?.coordinates ?? '',
      phone: business?.phone ?? '',
      whatsapp: business?.whatsapp ?? '',
    },
  });

  const coordinatesText = useWatch({ control, name: 'coordinates' });
  const parsed = parseCoordinates(coordinatesText ?? '');
  const outside = parsed !== null && !isInsideBoyeros(parsed);

  async function onSubmit(values: BusinessValues) {
    setError(null);
    setSaved(false);
    if (business) {
      const result = await updateBusiness({ id: business.id, ...values });
      if (!result.ok) return setError(result.error);
      setSaved(true);
      router.refresh();
      return;
    }
    const result = await createBusiness(values);
    if (!result.ok) return setError(result.error);
    router.push(`/negocios/${result.data.id}`);
  }

  return (
    <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      {error ? <Alert kind="error">{error}</Alert> : null}
      <Field label="Nombre del negocio" htmlFor="biz-name" error={errors.name?.message}>
        <input id="biz-name" className="input" {...register('name')} />
      </Field>
      <Field label="Categoría" htmlFor="biz-category" error={errors.categoryId?.message}>
        <select id="biz-category" className="input" {...register('categoryId')}>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Dirección (opcional)" htmlFor="biz-address" error={errors.address?.message}>
        <input id="biz-address" className="input" {...register('address')} />
      </Field>
      <Field
        label="Coordenadas"
        htmlFor="biz-coordinates"
        hint="En Google Maps, toca el lugar y copia los dos números. Ejemplo: 23.0123, -82.4012"
        error={errors.coordinates?.message}
      >
        <input
          id="biz-coordinates"
          className="input"
          inputMode="decimal"
          {...register('coordinates')}
        />
      </Field>
      {outside ? (
        <Alert kind="warn">
          Estas coordenadas quedan fuera del mapa de Boyeros. Puedes guardarlas, pero revisa que no
          estén cambiadas o mal copiadas.
        </Alert>
      ) : null}
      <Field label="Teléfono (opcional)" htmlFor="biz-phone" error={errors.phone?.message}>
        <input id="biz-phone" className="input" inputMode="tel" {...register('phone')} />
      </Field>
      <Field label="WhatsApp (opcional)" htmlFor="biz-whatsapp" error={errors.whatsapp?.message}>
        <input id="biz-whatsapp" className="input" inputMode="tel" {...register('whatsapp')} />
      </Field>
      <button type="submit" className="btn" disabled={isSubmitting}>
        <Save size={20} aria-hidden />
        {business ? 'Guardar cambios' : 'Crear negocio'}
      </button>
      {saved ? <Alert kind="success">Cambios guardados.</Alert> : null}
    </form>
  );
}
