'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LogIn } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Alert, Field } from '../../components/ui';
import { signIn } from './actions';
import { type LoginValues, loginSchema } from './schemas';

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    setError(null);
    const result = await signIn(values);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.replace('/');
    router.refresh();
  }

  return (
    <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      {error ? <Alert kind="error">{error}</Alert> : null}
      <Field label="Correo" htmlFor="email" error={errors.email?.message}>
        <input
          id="email"
          type="email"
          autoComplete="username"
          className="input"
          {...register('email')}
        />
      </Field>
      <Field label="Contraseña" htmlFor="password" error={errors.password?.message}>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          className="input"
          {...register('password')}
        />
      </Field>
      <button type="submit" className="btn" disabled={isSubmitting}>
        <LogIn size={20} aria-hidden />
        {isSubmitting ? 'Entrando...' : 'Entrar'}
      </button>
    </form>
  );
}
