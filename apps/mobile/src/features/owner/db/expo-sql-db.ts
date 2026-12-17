import * as SQLite from 'expo-sqlite';

import { migrate } from './migrations';
import type { SqlDb, SqlValue } from './sql-db';

const DATABASE_NAME = 'haycerca-owner.db';

/** Abre la base local del dueño y la deja al día con las migraciones. */
export async function openOwnerDb(): Promise<SqlDb> {
  const native = await SQLite.openDatabaseAsync(DATABASE_NAME);
  const db: SqlDb = {
    exec: (sql) => native.execAsync(sql),
    run: async (sql, params: SqlValue[] = []) => {
      await native.runAsync(sql, params);
    },
    all: <T>(sql: string, params: SqlValue[] = []) => native.getAllAsync<T>(sql, params),
    first: <T>(sql: string, params: SqlValue[] = []) => native.getFirstAsync<T>(sql, params),
    transaction: (task) => native.withTransactionAsync(task),
  };
  await db.exec('PRAGMA journal_mode = WAL');
  await migrate(db);
  return db;
}
