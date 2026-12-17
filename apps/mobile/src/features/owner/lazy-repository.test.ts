import { createLazyRepository } from './lazy-repository';
import type { OwnerRepository } from './owner-repository';

function fakeRepo(): OwnerRepository {
  return {
    getUserId: async () => 'u1',
    setUserId: async () => undefined,
    reset: async () => undefined,
    getSnapshot: async () => null,
    replaceSnapshot: async () => undefined,
    listPending: async () => [],
    enqueue: async () => undefined,
    confirmOps: async () => undefined,
  };
}

describe('createLazyRepository', () => {
  it('abre la base una sola vez, al primer uso', async () => {
    const open = jest.fn(async () => fakeRepo());
    const repo = createLazyRepository(open);
    expect(open).not.toHaveBeenCalled();
    await Promise.all([repo.getUserId(), repo.listPending(), repo.getSnapshot()]);
    expect(open).toHaveBeenCalledTimes(1);
  });

  it('si abrir falla, el siguiente intento vuelve a probar', async () => {
    const open = jest
      .fn<Promise<OwnerRepository>, []>()
      .mockRejectedValueOnce(new Error('disco lleno'))
      .mockResolvedValueOnce(fakeRepo());
    const repo = createLazyRepository(open);
    await expect(repo.getUserId()).rejects.toThrow('disco lleno');
    await expect(repo.getUserId()).resolves.toBe('u1');
  });
});
