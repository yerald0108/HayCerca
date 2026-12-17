import { useEffect, useState } from 'react';

/** Hora actual que se refresca sola, para que "hace 3 horas" no se quede desactualizado. */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
