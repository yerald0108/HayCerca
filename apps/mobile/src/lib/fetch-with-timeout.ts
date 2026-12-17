export const REQUEST_TIMEOUT_MS = 20_000;

type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

/**
 * Con mala señal una petición puede quedarse colgada mucho rato. Se corta a los 20 segundos
 * para que la app lo trate como falta de conexión y reintente más tarde.
 */
export function createFetchWithTimeout(
  baseFetch: FetchLike,
  timeoutMs: number = REQUEST_TIMEOUT_MS,
): FetchLike {
  return async (input, init) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const outer = init?.signal;
    if (outer) {
      if (outer.aborted) controller.abort();
      else outer.addEventListener('abort', () => controller.abort(), { once: true });
    }
    try {
      return await baseFetch(input, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  };
}
