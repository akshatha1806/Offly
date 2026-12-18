import storage from "@react-native-async-storage/async-storage";
import { openDatabaseAsync, SQLiteDatabase } from "expo-sqlite";
import { Visit, visitSchema } from "../types/visit.types";

const prefix = "visits.v1.";
let connection: Promise<SQLiteDatabase> | undefined;

export function insertVisit(db: SQLiteDatabase, visit: Visit) {
  return db.runAsync(
    "INSERT INTO visits (id, createdAt, shop, outcome, note, synced) VALUES (?, ?, ?, ?, ?, ?)",
    visit.id,
    visit.createdAt,
    visit.shop,
    visit.outcome,
    visit.note,
    Number(visit.synced),
  );
}

export async function migrateVisits(db: SQLiteDatabase) {
  const version = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version",
  );
  if (version?.user_version) return;

  const keys = (await storage.getAllKeys()).filter((key) =>
    key.startsWith(prefix),
  );
  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      CREATE TABLE visits (
        id TEXT PRIMARY KEY NOT NULL,
        createdAt INTEGER NOT NULL,
        shop TEXT NOT NULL,
        outcome TEXT NOT NULL,
        note TEXT NOT NULL,
        synced INTEGER NOT NULL CHECK (synced IN (0, 1))
      );
      CREATE INDEX visits_date ON visits(createdAt DESC);
      CREATE INDEX visits_pending ON visits(createdAt) WHERE synced = 0;
    `);
    for (let offset = 0; offset < keys.length; offset += 100) {
      const entries = await storage.multiGet(keys.slice(offset, offset + 100));
      for (const [key, value] of entries) {
        const visit = visitSchema.parse(JSON.parse(value ?? "null"));
        if (key !== prefix + visit.id) throw new Error("Visit ID mismatch");
        await insertVisit(db, visit);
      }
    }
    await db.execAsync("PRAGMA user_version = 1");
  });
}

async function openVisits() {
  const db = await openDatabaseAsync("visits.db");
  try {
    await migrateVisits(db);
    return db;
  } catch (error) {
    await db.closeAsync();
    throw error;
  }
}

export function visitDatabase() {
  connection ??= openVisits().catch((error) => {
    connection = undefined;
    throw error;
  });
  return connection;
}
