'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

import { Alert } from '../../components/ui';
import type { Credentials } from './actions';

export function CredentialsCard({
  credentials,
  onClose,
}: {
  credentials: Credentials;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  async function copy() {
    const text = `Usuario: ${credentials.username}\nContraseña: ${credentials.password}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setCopyFailed(false);
    } catch {
      setCopyFailed(true);
    }
  }

  return (
    <div className="card stack" role="region" aria-label="Datos de acceso">
      <Alert kind="warn">
        Anota o copia estos datos ahora. La contraseña no se vuelve a mostrar; si se pierde, hay que
        generar una nueva.
      </Alert>
      <div className="credentials">
        <span>Usuario: {credentials.username}</span>
        <span>Contraseña: {credentials.password}</span>
      </div>
      {copyFailed ? (
        <Alert kind="error">No se pudo copiar. Selecciona el texto y cópialo a mano.</Alert>
      ) : null}
      <div className="row">
        <button type="button" className="btn" onClick={copy}>
          {copied ? <Check size={20} aria-hidden /> : <Copy size={20} aria-hidden />}
          {copied ? 'Copiado' : 'Copiar usuario y contraseña'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Ya los anoté
        </button>
      </div>
    </div>
  );
}
