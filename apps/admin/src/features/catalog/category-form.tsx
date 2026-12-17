'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Save } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Alert, Field } from '../../components/ui';
import { createCategory, updateCategory } from './actions';
import { type CategoryCreateValues, categoryCreateSchema } from './schemas';

type Props =
  | { mode: 'create'; kind: 'negocio' | 'producto' }
  | { mode: 'edit'; id: string; initialName: string };

export function CategoryForm(props: Props) {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const kind = props.mode === 'create' ? props.kind : 'negocio';
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryCreateValues>({
    resolver: zodResolver(categoryCreateSchema),
    defaultValues: { kind, name: props.mode === 'edit' ? props.initialName : '' },
  });

  const inputId = props.mode === 'create' ? `cat-new-${props.kind}` : `cat-${props.id}`;

  async function onSubmit(values: CategoryCreateValues) {
    setError(null);
    setSaved(false);
    const result =
      props.mode === 'create'
        ? await createCategory(values)
        : await updateCategory({ id: props.id, name: values.name });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (props.mode === 'create') reset({ kind, name: '' });
    else setSaved(true);
  }

  return (
    <form className="form-inline" onSubmit={handleSubmit(onSubmit)} noValidate>
      <input type="hidden" {...register('kind')} />
      <Field
        label={props.mode === 'create' ? 'Nombre de la categoría nueva' : 'Nombre'}
        htmlFor={inputId}
        error={errors.name?.message}
      >
        <input id={inputId} className="input" {...register('name')} />
      </Field>
      <button type="submit" className="btn btn-small" disabled={isSubmitting}>
        {props.mode === 'create' ? <Plus size={16} aria-hidden /> : <Save size={16} aria-hidden />}
        {props.mode === 'create' ? 'Agregar' : 'Guardar'}
      </button>
      {error ? <Alert kind="error">{error}</Alert> : null}
      {saved ? <Alert kind="success">Guardado.</Alert> : null}
    </form>
  );
}
