import storage from "@react-native-async-storage/async-storage";
import { openDatabaseAsync } from "expo-sqlite";
import { migrateVisits, visitDatabase } from "../visitDatabase";
import { readVisits } from "../visitService";

const base = { shop: "Market", outcome: "Sold", note: "", synced: true };
beforeEach(() => storage.clear());

it("imports once, retaining older pending visits and excluding synced visits outside the day", async () => {
  const visits = [
    { ...base, id: "old", createdAt: 1 },
    { ...base, id: "pending", createdAt: 2, synced: false },
    { ...base, id: "today", createdAt: 3 },
    { ...base, id: "tomorrow", createdAt: 4 },
  ];
  for (const visit of visits) {
    await storage.setItem("visits.v1." + visit.id, JSON.stringify(visit));
  }
  await storage.setItem("app.language", "hi");
  await storage.setItem("stub.old", "{}");
  const [rows, db] = await Promise.all([readVisits(3, 4), visitDatabase()]);
  expect(rows).toEqual([visits[2], visits[1]]);
  await migrateVisits(db);
  expect(await readVisits(0, 5)).toEqual([...visits].reverse());
  expect(await storage.getItem("app.language")).toBe("hi");
});

it("rolls back an invalid import and allows a corrected retry", async () => {
  const db = await openDatabaseAsync(":memory:");
  const visit = { ...base, id: "a", createdAt: 1 };
  await storage.setItem("visits.v1.a", JSON.stringify(visit));
  await storage.setItem("visits.v1.b", JSON.stringify(visit));
  await expect(migrateVisits(db)).rejects.toThrow("Visit ID mismatch");
  expect(await storage.getItem("visits.v1.a")).toBe(JSON.stringify(visit));
  await storage.removeItem("visits.v1.b");
  await migrateVisits(db);
  expect(await db.getAllAsync("SELECT id FROM visits")).toEqual([{ id: "a" }]);
  await db.closeAsync();
});
