import storage from "@react-native-async-storage/async-storage";
import { Visit, VisitInput, visitSchema } from "../types/visit.types";
import { insertVisit, visitDatabase } from "./visitDatabase";

export async function saveVisit(input: VisitInput) {
  const createdAt = Date.now();
  const visit = visitSchema.parse({
    ...input,
    createdAt,
    id: createdAt + "-" + Math.random().toString(36).slice(2),
    // Persist pending status so unsent visits survive an app restart.
    synced: false,
  });
  await insertVisit(await visitDatabase(), visit);
  return visit;
}

export async function readVisits(start: number, end: number) {
  const db = await visitDatabase();
  const rows = await db.getAllAsync<{ synced: number }>(
    `SELECT * FROM visits
     WHERE (createdAt >= ? AND createdAt < ?) OR synced = 0
     ORDER BY createdAt DESC`,
    start,
    end,
  );
  return rows.map((row) =>
    visitSchema.parse({ ...row, synced: row.synced === 1 }),
  );
}

// Until a backend is available, sync writes a separate local copy.
const localStub = (visit: Visit) =>
  storage.setItem(
    "stub." + visit.id,
    JSON.stringify({
      id: visit.id,
      createdAt: visit.createdAt,
      shop: visit.shop,
      outcome: visit.outcome,
      note: visit.note,
    }),
  );

export async function syncVisits(visits: Visit[], send = localStub) {
  const results = await Promise.allSettled(
    visits
      .filter((v) => !v.synced)
      .map(async (visit) => {
        // Record success per visit so a failure elsewhere in the batch leaves only unfinished visits pending.
        await send(visit);
        const db = await visitDatabase();
        await db.runAsync(
          "UPDATE visits SET synced = 1 WHERE id = ?",
          visit.id,
        );
      }),
  );
  if (results.some((result) => result.status === "rejected"))
    throw new Error("Sync incomplete");
}
