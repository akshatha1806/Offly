import storage from "@react-native-async-storage/async-storage";
import { Visit, VisitInput, visitSchema } from "../types/visit.types";
const prefix = "visits.v1.";
const write = (visit: Visit) =>
  storage.setItem(prefix + visit.id, JSON.stringify(visit));

export async function saveVisit(input: VisitInput) {
  const createdAt = Date.now();
  const visit = visitSchema.parse({
    ...input,
    createdAt,
    id: createdAt + "-" + Math.random().toString(36).slice(2),
    // Persist pending status so unsent visits survive an app restart.
    synced: false,
  });
  await write(visit);
  return visit;
}

export async function readVisits() {
  const keys = (await storage.getAllKeys()).filter((key) =>
    key.startsWith(prefix),
  );
  const entries = await storage.multiGet(keys);
  return entries
    .map(([key, value]) => {
      const visit = visitSchema.parse(JSON.parse(value ?? "null"));
      if (key !== prefix + visit.id) throw new Error("Visit ID mismatch");
      return visit;
    })
    .sort((a, b) => b.createdAt - a.createdAt);
}

// Sync currently simulates a backend in AsyncStorage. The stub prefix keeps copies out of readVisits.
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
        await write({ ...visit, synced: true });
      }),
  );
  if (results.some((result) => result.status === "rejected"))
    throw new Error("Sync incomplete");
}
