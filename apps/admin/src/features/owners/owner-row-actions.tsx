'use client';

import { KeyRound, UserCheck, UserX } from 'lucide-react';
import { useState, useTransition } from 'react';

import { Alert } from '../../components/ui';
import { type Credentials, resetOwnerPassword, setOwnerActive } from './actions';
import { CredentialsCard } from './credentials-card';

export function OwnerRowActions({
  userId,
  username,
  active,
}: {
  userId: string;
  username: string;
  active: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<Credentials | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  function toggle() {
    setError(null);
    startTransition(async () => {
      const result = await setOwnerActive({ userId, active: !active });
      if (!result.ok) setError(result.error);
    });
  }

  function reset() {
    setError(null);
    setConfirmingReset(false);
    startTransition(async () => {
      const result = await resetOwnerPassword({ userId });
      if (!result.ok) return setError(result.error);
      setCredentials(result.data);
    });
  }

  return (
    <div className="stack">
      <div className="row">
        <button
          type="button"
          className={active ? 'btn btn-danger btn-small' : 'btn btn-secondary btn-small'}
          onClick={toggle}
          disabled={pending}
          aria-label={`${active ? 'Desactivar' : 'Reactivar'} la cuenta ${username}`}
        >
          {active ? <UserX size={16} aria-hidden /> : <UserCheck size={16} aria-hidden />}
          {active ? 'Desactivar' : 'Reactivar'}
        </button>
        {confirmingReset ? (
          <>
            <span>La contraseña actual dejará de funcionar.</span>
            <button type="button" className="btn btn-small" onClick={reset} disabled={pending}>
              Sí, generar nueva
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-small"
              onClick={() => setConfirmingReset(false)}
            >
              Cancelar
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn btn-secondary btn-small"
            onClick={() => setConfirmingReset(true)}
            disabled={pending}
            aria-label={`Generar nueva contraseña para ${username}`}
          >
            <KeyRound size={16} aria-hidden />
            Nueva contraseña
          </button>
        )}
      </div>
      {error ? <Alert kind="error">{error}</Alert> : null}
      {credentials ? (
        <CredentialsCard credentials={credentials} onClose={() => setCredentials(null)} />
      ) : null}
    </div>
  );
}
