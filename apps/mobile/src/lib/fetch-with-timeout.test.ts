import { createFetchWithTimeout } from './fetch-with-timeout';

describe('createFetchWithTimeout', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('devuelve la respuesta si llega a tiempo', async () => {
    const response = { ok: true } as Response;
    const wrapped = createFetchWithTimeout(async () => response, 1000);
    await expect(wrapped('https://x.test')).resolves.toBe(response);
  });

  it('aborta la petición si tarda más que el límite', async () => {
    jest.useFakeTimers();
    const slow = (_: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          const error = new Error('aborted');
          error.name = 'AbortError';
          reject(error);
        });
      });
    const wrapped = createFetchWithTimeout(slow, 1000);
    const promise = wrapped('https://x.test');
    const assertion = expect(promise).rejects.toMatchObject({ name: 'AbortError' });
    await jest.advanceTimersByTimeAsync(1001);
    await assertion;
  });
});
