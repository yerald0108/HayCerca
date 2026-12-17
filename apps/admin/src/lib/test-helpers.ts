/* Ayudantes solo para pruebas: un cliente de Supabase falso que registra las operaciones. */
import { vi } from 'vitest';

type Result = { data?: unknown; error?: unknown; count?: number | null };

export type RecordedCall = { table: string; op: string; args: unknown[] };

export function fakeSupabase(results: Record<string, Result | Result[]> = {}) {
  const calls: RecordedCall[] = [];
  const queues = new Map<string, Result[]>(
    Object.entries(results).map(([table, value]) => [
      table,
      Array.isArray(value) ? [...value] : [value],
    ]),
  );

  function next(table: string): Result {
    const queue = queues.get(table) ?? [];
    const result = queue.length > 1 ? (queue.shift() as Result) : (queue[0] ?? {});
    return { data: null, error: null, count: null, ...result };
  }

  function builder(table: string) {
    const b: Record<string, unknown> = {};
    for (const op of ['select', 'insert', 'update', 'delete', 'eq', 'in', 'order', 'range']) {
      b[op] = (...args: unknown[]) => {
        calls.push({ table, op, args });
        return b;
      };
    }
    const settle = () => Promise.resolve(next(table));
    b.single = settle;
    b.maybeSingle = settle;
    b.then = (resolve: (value: Result) => unknown, reject?: (reason: unknown) => unknown) =>
      settle().then(resolve, reject);
    return b;
  }

  return { client: { from: (table: string) => builder(table) }, calls, vi };
}
