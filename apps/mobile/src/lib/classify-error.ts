export type ErrorKind = 'sin_conexion' | 'cuenta_inactiva' | 'sesion' | 'otro';

function describe(error: unknown): { name: string; message: string; code: string; status: number } {
  const e = (typeof error === 'object' && error !== null ? error : {}) as Record<string, unknown>;
  return {
    name: typeof e.name === 'string' ? e.name : '',
    message: typeof e.message === 'string' ? e.message : typeof error === 'string' ? error : '',
    code: typeof e.code === 'string' ? e.code : '',
    status: typeof e.status === 'number' ? e.status : 0,
  };
}

/**
 * Agrupa los errores de red y de Supabase en los casos que la app sabe explicar al dueño.
 */
export function classifyError(error: unknown): ErrorKind {
  const { name, message, code, status } = describe(error);

  if (message.includes('cuenta_inactiva')) return 'cuenta_inactiva';

  if (
    name === 'AuthRetryableFetchError' ||
    name === 'AbortError' ||
    /network request failed|failed to fetch|fetch failed|networkerror|timed? ?out|aborted/i.test(
      message,
    )
  ) {
    return 'sin_conexion';
  }

  if (
    code === 'PGRST301' ||
    code === 'PGRST303' ||
    name === 'AuthSessionMissingError' ||
    status === 401 ||
    /jwt|refresh token|session (missing|expired)|permission denied for function/i.test(message)
  ) {
    return 'sesion';
  }

  return 'otro';
}
