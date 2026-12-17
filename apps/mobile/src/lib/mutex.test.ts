import { createMutex } from './mutex';

describe('createMutex', () => {
  it('no mezcla tareas y respeta el orden', async () => {
    const run = createMutex();
    const log: string[] = [];
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    const a = run(async () => {
      log.push('a-inicio');
      await wait(20);
      log.push('a-fin');
    });
    const b = run(async () => {
      log.push('b-inicio');
    });
    await Promise.all([a, b]);
    expect(log).toEqual(['a-inicio', 'a-fin', 'b-inicio']);
  });

  it('una tarea que falla no bloquea las siguientes', async () => {
    const run = createMutex();
    await expect(run(async () => Promise.reject(new Error('x')))).rejects.toThrow('x');
    await expect(run(async () => 5)).resolves.toBe(5);
  });
});
