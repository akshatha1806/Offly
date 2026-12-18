import type { SQLInputValue } from "node:sqlite";

export async function openDatabaseAsync() {
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
  const db = new DatabaseSync(":memory:");
  return {
    execAsync: async (sql: string) => db.exec(sql),
    runAsync: async (sql: string, ...params: SQLInputValue[]) =>
      db.prepare(sql).run(...params),
    getFirstAsync: async (sql: string) => db.prepare(sql).get() ?? null,
    getAllAsync: async (sql: string, ...params: SQLInputValue[]) =>
      db.prepare(sql).all(...params),
    closeAsync: async () => db.close(),
    async withTransactionAsync(task: () => Promise<void>) {
      db.exec("BEGIN");
      try {
        await task();
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
  };
}
