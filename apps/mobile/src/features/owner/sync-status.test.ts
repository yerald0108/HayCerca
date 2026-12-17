import { SYNC_TEXTS, type SyncStatusInput, describeSyncStatus } from './sync-status';

const now = new Date('2026-12-15T12:00:00.000Z');
const base: SyncStatusInput = {
  online: true,
  syncing: false,
  pendingCount: 0,
  outcome: { status: 'ok', sent: 0 },
  syncedAt: '2026-12-15T11:55:00.000Z',
  now,
};

describe('describeSyncStatus', () => {
  it('todo enviado', () => {
    expect(describeSyncStatus(base)).toEqual({
      tone: 'ok',
      text: 'Todo enviado. Sincronizado hace 5 minutos.',
      canSyncNow: false,
    });
  });

  it('con pendientes ofrece sincronizar ahora', () => {
    expect(describeSyncStatus({ ...base, pendingCount: 1 })).toEqual({
      tone: 'info',
      text: '1 cambio sin enviar',
      canSyncNow: true,
    });
    expect(describeSyncStatus({ ...base, pendingCount: 3 }).text).toBe('3 cambios sin enviar');
  });

  it('mientras sincroniza no ofrece el botón', () => {
    expect(describeSyncStatus({ ...base, syncing: true, pendingCount: 2 })).toMatchObject({
      tone: 'info',
      text: SYNC_TEXTS.syncing,
      canSyncNow: false,
    });
  });

  it('sin conexión explica que los cambios se guardan en el teléfono', () => {
    const view = describeSyncStatus({ ...base, online: false, pendingCount: 2 });
    expect(view.tone).toBe('warn');
    expect(view.text).toContain('Sin conexión');
    expect(view.text).toContain('2 cambios sin enviar');
    expect(view.canSyncNow).toBe(false);
  });

  it('cuando el envío falla por conexión aunque el teléfono diga que hay red, deja reintentar', () => {
    const view = describeSyncStatus({
      ...base,
      pendingCount: 1,
      outcome: { status: 'sin_conexion' },
    });
    expect(view.tone).toBe('warn');
    expect(view.canSyncNow).toBe(true);
  });

  it('cuenta inactiva avisa y conserva los pendientes', () => {
    const view = describeSyncStatus({
      ...base,
      pendingCount: 2,
      outcome: { status: 'cuenta_inactiva' },
    });
    expect(view.tone).toBe('error');
    expect(view.text).toContain('Tu cuenta no está activa. Contacta al administrador.');
    expect(view.text).toContain('2 cambios sin enviar en el teléfono');
    expect(view.canSyncNow).toBe(false);
  });

  it('negocio sin verificar y sin cuenta tienen su mensaje', () => {
    expect(describeSyncStatus({ ...base, outcome: { status: 'negocio_no_verificado' } }).text).toBe(
      SYNC_TEXTS.unverified,
    );
    expect(describeSyncStatus({ ...base, outcome: { status: 'sin_cuenta' } }).text).toBe(
      SYNC_TEXTS.noAccount,
    );
  });

  it('un error general deja reintentar', () => {
    expect(describeSyncStatus({ ...base, outcome: { status: 'error' } })).toEqual({
      tone: 'error',
      text: SYNC_TEXTS.error,
      canSyncNow: true,
    });
  });
});
