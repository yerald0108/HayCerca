import type { SqlDb } from './sql-db';

/**
 * Cada elemento lleva la base de la versión N a la N+1. Nunca se edita una migración ya
 * publicada: se agrega una nueva al final.
 */
export const MIGRATIONS: string[] = [
  `
  CREATE TABLE meta (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
  CREATE TABLE products (
    product_id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    presentation TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL,
    confirmed_at TEXT
  );
  CREATE TABLE outbox (
    seq INTEGER PRIMARY KEY AUTOINCREMENT,
    op_id TEXT NOT NULL UNIQUE,
    product_id TEXT NOT NULL,
    status TEXT NOT NULL,
    changed_at TEXT NOT NULL
  );
  CREATE INDEX outbox_product_idx ON outbox (product_id);
  `,
];

export async function migrate(db: SqlDb): Promise<void> {
  const row = await db.first<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  for (let version = current; version < MIGRATIONS.length; version += 1) {
    const sql = MIGRATIONS[version];
    if (sql === undefined) continue;
    await db.transaction(async () => {
      await db.exec(sql);
      await db.exec(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
