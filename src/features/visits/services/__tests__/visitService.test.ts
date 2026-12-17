import storage from "@react-native-async-storage/async-storage";
import { readVisits, saveVisit, syncVisits } from "../visitService";
const input = { shop: "Market", outcome: "Sold", note: "" };
beforeEach(async () => {
  await storage.clear();
});
it("recovers partial failures from disk and retries only outstanding visits", async () => {
  const first = await saveVisit(input);
  await saveVisit({ ...input, shop: "Cafe" });
  await expect(
    syncVisits(await readVisits(), async (visit) => {
      if (visit.id === first.id) throw Error();
    }),
  ).rejects.toThrow();
  const retry = jest.fn().mockResolvedValue(undefined);
  await syncVisits(await readVisits(), retry);
  expect(retry).toHaveBeenCalledTimes(1);
  expect(retry).toHaveBeenCalledWith(first);
  expect((await readVisits()).map((v) => v.synced)).toEqual([true, true]);
});
it("keeps visits saved during a sync", async () => {
  const visit = await saveVisit(input);
  await syncVisits([visit], async () => {
    await saveVisit(input);
  });
  expect((await readVisits()).filter((v) => !v.synced)).toHaveLength(1);
});
