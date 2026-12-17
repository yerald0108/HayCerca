/** Resultado de una acción del servidor, pensado para mostrarse tal cual en un formulario. */
export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

export function ok(): ActionResult;
export function ok<T>(data: T): ActionResult<T>;
export function ok<T>(data?: T): ActionResult<T | undefined> {
  return { ok: true, data };
}

export function fail(error: string): { ok: false; error: string } {
  return { ok: false, error };
}

type PostgrestLikeError = { code?: string; message?: string };

/** Traduce los errores más comunes de la base de datos a un mensaje que se entienda. */
export function describeDatabaseError(error: PostgrestLikeError, fallback: string): string {
  switch (error.code) {
    case '23505':
      return 'Ya existe un registro con esos datos.';
    case '23503':
      return 'No se puede hacer: hay otros datos que dependen de este registro.';
    case '23514':
      return 'Alguno de los datos no es válido.';
    case '42501':
      return 'Tu cuenta no tiene permiso para hacer esto.';
    default:
      return fallback;
  }
}
