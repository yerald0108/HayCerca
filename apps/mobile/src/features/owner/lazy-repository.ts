import type { OwnerRepository } from './owner-repository';

/**
 * La base local se abre de forma asíncrona; este envoltorio deja crear la tienda enseguida
 * y abre la base la primera vez que hace falta.
 */
export function createLazyRepository(open: () => Promise<OwnerRepository>): OwnerRepository {
  let opened: Promise<OwnerRepository> | null = null;
  const get = () => {
    opened ??= open().catch((error: unknown) => {
      opened = null;
      throw error;
    });
    return opened;
  };
  return {
    getUserId: async () => (await get()).getUserId(),
    setUserId: async (userId) => (await get()).setUserId(userId),
    reset: async () => (await get()).reset(),
    getSnapshot: async () => (await get()).getSnapshot(),
    replaceSnapshot: async (snapshot) => (await get()).replaceSnapshot(snapshot),
    listPending: async () => (await get()).listPending(),
    enqueue: async (ops) => (await get()).enqueue(ops),
    confirmOps: async (items) => (await get()).confirmOps(items),
  };
}
