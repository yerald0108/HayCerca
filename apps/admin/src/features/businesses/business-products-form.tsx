'use client';

import { Save } from 'lucide-react';
import { useState, useTransition } from 'react';

import { Alert } from '../../components/ui';
import { setBusinessProducts } from './actions';

type Props = {
  businessId: string;
  products: { id: string; label: string; active: boolean }[];
  assignedIds: string[];
};

export function BusinessProductsForm({ businessId, products, assignedIds }: Props) {
  const [selected, setSelected] = useState(() => new Set(assignedIds));
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);

  function toggle(id: string) {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setMessage(null);
  }

  function save() {
    startTransition(async () => {
      const result = await setBusinessProducts({ businessId, productIds: [...selected] });
      setMessage(
        result.ok
          ? { kind: 'success', text: 'Productos guardados.' }
          : { kind: 'error', text: result.error },
      );
    });
  }

  return (
    <div className="stack">
      <p className="muted">
        Los productos nuevos empiezan como &quot;sin confirmar&quot;. Si quitas uno, se pierde su
        estado actual en este negocio.
      </p>
      <div className="checklist">
        {products.map((product) => (
          <label key={product.id} className="check-item">
            <input
              type="checkbox"
              checked={selected.has(product.id)}
              onChange={() => toggle(product.id)}
            />
            {product.label}
            {product.active ? '' : ' (desactivado)'}
          </label>
        ))}
      </div>
      {message ? <Alert kind={message.kind}>{message.text}</Alert> : null}
      <div>
        <button type="button" className="btn" onClick={save} disabled={pending}>
          <Save size={20} aria-hidden />
          Guardar productos
        </button>
      </div>
    </div>
  );
}
