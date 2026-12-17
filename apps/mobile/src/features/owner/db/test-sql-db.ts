import type { SqlDb, SqlValue } from './sql-db';

type NodeStatement = {
  run(...params: SqlValue[]): unknown;
  all(...params: SqlValue[]): unknown[];
  get(...params: SqlValue[]): unknown;
};
type NodeDatabase = { exec(sql: string): void; prepare(sql: string): NodeStatement };
type NodeSqlite = { DatabaseSync: new (path: string) => NodeDatabase };

/**
 * Base SQLite en memoria para las pruebas, con el SQLite que trae Node.
 * Devuelve null si esta versión de Node no lo incluye (en ese caso las pruebas se omiten).
 */
export function createTestSqlDb(): SqlDb | null {
  const sqlite = process.getBuiltinModule?.('node:sqlite') as NodeSqlite | undefined;
  if (!sqlite) return null;
  const native = new sqlite.DatabaseSync(':memory:');
  return {
    exec: async (sql) => native.exec(sql),
    run: async (sql, params = []) => {
      native.prepare(sql).run(...params);
    },
    all: async <T>(sql: string, params: SqlValue[] = []) =>
      native.prepare(sql).all(...params) as T[],
    first: async <T>(sql: string, params: SqlValue[] = []) =>
      (native.prepare(sql).get(...params) as T | undefined) ?? null,
    transaction: async (task) => {
      native.exec('BEGIN');
      try {
        await task();
        native.exec('COMMIT');
      } catch (error) {
        native.exec('ROLLBACK');
        throw error;
      }
    },
  };
}
