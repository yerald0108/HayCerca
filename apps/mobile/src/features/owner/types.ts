import type { StockStatus } from '@haycerca/shared';

export type Verification = 'pendiente' | 'verificado' | 'suspendido';

/** Producto del negocio tal como lo confirmó el servidor la última vez. */
export type SnapshotProduct = {
  productId: string;
  name: string;
  presentation: string | null;
  sortOrder: number;
  status: StockStatus;
  confirmedAt: string | null;
};

export type OwnerSnapshot = {
  businessId: string;
  businessName: string;
  verification: Verification;
  products: SnapshotProduct[];
  /** Cuándo se descargó del servidor (hora del teléfono). */
  syncedAt: string;
};

/** Cambio hecho por el dueño que todavía no llegó al servidor. */
export type PendingOp = {
  opId: string;
  productId: string;
  status: StockStatus;
  /** Hora del teléfono en que se hizo el cambio. */
  changedAt: string;
};

/** Lo que se muestra de cada producto: el cambio pendiente manda sobre lo del servidor. */
export type ProductView = {
  productId: string;
  name: string;
  presentation: string | null;
  status: StockStatus;
  confirmedAt: string | null;
  pending: boolean;
};

export type OwnerState =
  | { kind: 'ok'; snapshot: Omit<OwnerSnapshot, 'syncedAt'> }
  | { kind: 'sin_cuenta' }
  | { kind: 'cuenta_inactiva' }
  | { kind: 'negocio_no_verificado'; businessName: string };
