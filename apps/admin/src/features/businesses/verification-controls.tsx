'use client';

import { useState, useTransition } from 'react';

import { Alert } from '../../components/ui';
import { setVerification } from './actions';
import { verificationLabels, verificationValues } from './schemas';

type Props = {
  businessId: string;
  current: (typeof verificationValues)[number];
  blockers: string[];
};

export function VerificationControls({ businessId, current, blockers }: Props) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function change(verification: (typeof verificationValues)[number]) {
    setError(null);
    startTransition(async () => {
      const result = await setVerification({ id: businessId, verification });
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <div className="stack">
      {blockers.length > 0 ? (
        <Alert kind="warn">
          Para verificar este negocio falta:
          <ul>
            {blockers.map((blocker) => (
              <li key={blocker}>{blocker}</li>
            ))}
          </ul>
        </Alert>
      ) : null}
      {error ? <Alert kind="error">{error}</Alert> : null}
      <div className="row">
        {verificationValues
          .filter((value) => value !== current)
          .map((value) => (
            <button
              key={value}
              type="button"
              className={value === 'suspendido' ? 'btn btn-danger' : 'btn btn-secondary'}
              onClick={() => change(value)}
              disabled={pending || (value === 'verificado' && blockers.length > 0)}
            >
              Pasar a {verificationLabels[value].toLowerCase()}
            </button>
          ))}
      </div>
    </div>
  );
}
