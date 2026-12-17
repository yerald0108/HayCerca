/** Lo mínimo que usa la app de SQLite; así la misma lógica se prueba sin el teléfono. */
export type SqlValue = string | number | null;

export type SqlDb = {
  exec(sql: string): Promise<void>;
  run(sql: string, params?: SqlValue[]): Promise<void>;
  all<T>(sql: string, params?: SqlValue[]): Promise<T[]>;
  first<T>(sql: string, params?: SqlValue[]): Promise<T | null>;
  transaction(task: () => Promise<void>): Promise<void>;
};
