'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Alert, Field } from '../../components/ui';
import { type Credentials, createOwner } from './actions';
import { CredentialsCard } from './credentials-card';
import {
  type CreateOwnerInput,
  type CreateOwnerValues,
  createOwnerSchema,
  ownerRoleLabels,
  ownerRoles,
} from './schemas';

type Props = {
  businesses: { id: string; name: string }[];
  defaultBusinessId?: string;
};

export function CreateOwnerForm({ businesses, defaultBusinessId }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<Credentials | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateOwnerInput, unknown, CreateOwnerValues>({
    resolver: zodResolver(createOwnerSchema),
    defaultValues: {
      businessId: defaultBusinessId ?? businesses[0]?.id ?? '',
      username: '',
      role: 'dueno',
    },
  });

  async function onSubmit(values: CreateOwnerValues) {
    setError(null);
    const result = await createOwner(values);
    if (!result.ok) return setError(result.error);
    setCredentials(result.data);
    reset({ businessId: values.businessId, username: '', role: 'dueno' });
  }

  return (
    <div className="stack">
      {credentials ? (
        <CredentialsCard credentials={credentials} onClose={() => setCredentials(null)} />
      ) : null}
      <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {error ? <Alert kind="error">{error}</Alert> : null}
        <Field label="Negocio" htmlFor="owner-business" error={errors.businessId?.message}>
          <select id="owner-business" className="input" {...register('businessId')}>
            {businesses.map((business) => (
              <option key={business.id} value={business.id}>
                {business.name}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Nombre de usuario"
          htmlFor="owner-username"
          hint="De 3 a 30 letras minúsculas o números, sin espacios. Ejemplo: cafelaesquina"
          error={errors.username?.message}
        >
          <input
            id="owner-username"
            className="input"
            autoComplete="off"
            autoCapitalize="none"
            {...register('username')}
          />
        </Field>
        <Field label="Tipo de cuenta" htmlFor="owner-role" error={errors.role?.message}>
          <select id="owner-role" className="input" {...register('role')}>
            {ownerRoles.map((role) => (
              <option key={role} value={role}>
                {ownerRoleLabels[role]}
              </option>
            ))}
          </select>
        </Field>
        <button type="submit" className="btn" disabled={isSubmitting}>
          <UserPlus size={20} aria-hidden />
          {isSubmitting ? 'Creando...' : 'Crear cuenta'}
        </button>
      </form>
    </div>
  );
}
