'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useState, useTransition } from 'react';

import type { ActionResult } from '../../lib/action-result';

type Props = {
  id: string;
  active: boolean;
  action: (input: unknown) => Promise<ActionResult>;
  /** Nombre del elemento, para el texto accesible del botón. */
  label: string;
};

export function ToggleActiveButton({ id, active, action, label }: Props) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onClick() {
    setError(null);
    startTransition(async () => {
      const result = await action({ id, active: !active });
      if (!result.ok) setError(result.error);
    });
  }

  const Icon = active ? EyeOff : Eye;
  return (
    <div>
      <button
        type="button"
        className="btn btn-secondary btn-small"
        onClick={onClick}
        disabled={pending}
        aria-label={`${active ? 'Desactivar' : 'Reactivar'} ${label}`}
      >
        <Icon size={16} aria-hidden />
        {active ? 'Desactivar' : 'Reactivar'}
      </button>
      {error ? (
        <span className="error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
