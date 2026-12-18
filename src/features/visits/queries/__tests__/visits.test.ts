import { visitDatabase } from "../../services/visitDatabase";
import storage from "@react-native-async-storage/async-storage";
import { saveVisit } from "../../services/visitService";
import { renderHook, waitFor, act } from "@testing-library/react-native";
import { useNetworkState } from "expo-network";
import { createQueryWrapper } from "@/test-utils/renderWithProviders";
import { useVisits } from "../useVisits";
import { useSaveVisit } from "../useSaveVisit";
import { useVisitSync } from "../useVisitSync";
it("syncs a local save on reconnect", async () => {
  const { result, rerender } = await renderHook(
    () => {
      const { data = [] } = useVisits();
      return { save: useSaveVisit(), sync: useVisitSync(data), data };
    },
    { wrapper: createQueryWrapper() },
  );
  await act(async () => {
    await result.current.save.mutateAsync({
      shop: "Store",
      outcome: "Sold",
      note: "",
    });
  });
  await waitFor(() => expect(result.current.sync.pending).toBe(1));
  jest.mocked(useNetworkState).mockReturnValue({ isConnected: true });
  await rerender({});
  await waitFor(() => expect(result.current.data[0]?.synced).toBe(true));
});

it("automatically retries a failed stub write after 15 seconds", async () => {
  jest.useFakeTimers();
  await storage.clear();
  await (await visitDatabase()).execAsync("DELETE FROM visits");
  await saveVisit({ shop: "Corner", outcome: "Closed", note: "" });
  jest.mocked(useNetworkState).mockReturnValue({ isConnected: true });
  jest.mocked(storage.setItem).mockRejectedValueOnce(new Error("Unavailable"));
  try {
    const { result } = await renderHook(
      () => useVisitSync(useVisits().data ?? []),
      { wrapper: createQueryWrapper() },
    );
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.pending).toBe(1);
    await act(async () => {
      await jest.advanceTimersByTimeAsync(15000);
    });
    await waitFor(() => expect(result.current.pending).toBe(0));
  } finally {
    jest.useRealTimers();
  }
});
