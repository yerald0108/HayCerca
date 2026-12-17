import { classifyError } from './classify-error';

describe('classifyError', () => {
  it('reconoce la cuenta inactiva', () => {
    expect(classifyError({ message: 'cuenta_inactiva', code: '42501' })).toBe('cuenta_inactiva');
  });

  it('reconoce la falta de conexión', () => {
    expect(classifyError(new TypeError('Network request failed'))).toBe('sin_conexion');
    expect(classifyError({ name: 'AuthRetryableFetchError', message: 'x' })).toBe('sin_conexion');
    expect(classifyError({ name: 'AbortError', message: 'The operation was aborted' })).toBe(
      'sin_conexion',
    );
  });

  it('reconoce una sesión vencida o inexistente', () => {
    expect(classifyError({ code: 'PGRST301', message: 'JWT expired' })).toBe('sesion');
    expect(classifyError({ message: 'permission denied for function apply_stock_changes' })).toBe(
      'sesion',
    );
    expect(classifyError({ name: 'AuthSessionMissingError', message: 'x' })).toBe('sesion');
  });

  it('el resto es otro', () => {
    expect(classifyError(new Error('algo raro'))).toBe('otro');
    expect(classifyError(undefined)).toBe('otro');
    expect(classifyError(null)).toBe('otro');
  });
});
