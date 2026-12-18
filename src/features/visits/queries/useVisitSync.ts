import { useEffect } from "react";
import { useNetworkState } from "expo-network";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { syncVisits } from "../services/visitService";
import { Visit } from "../types/visit.types";
import { visitKeys } from "./visitKeys";

export function useVisitSync(visits: Visit[]) {
  const network = useNetworkState();
  const online =
    network.isConnected === true && network.isInternetReachable !== false;
  const client = useQueryClient();
  const { mutate, isPending, isError } = useMutation({
    mutationFn: (batch: Visit[]) => syncVisits(batch),
    networkMode: "always",
    onSuccess: async (_, batch) => {
      await client.cancelQueries({ queryKey: visitKeys.all });
      const confirmed = new Set(batch.map((visit) => visit.id));
      client.setQueriesData<Visit[]>({ queryKey: visitKeys.all }, (current) =>
        current?.map((visit) =>
          confirmed.has(visit.id) ? { ...visit, synced: true } : visit,
        ),
      );
    },
    // A failed batch can include successful sends. Reload their saved flags before retrying.
    onSettled: () => client.invalidateQueries({ queryKey: visitKeys.all }),
  });
  const pending = visits.filter((v) => !v.synced).length;
  // While TodayScreen is mounted, reconnecting or saving a visit can start a sync.
  useEffect(() => {
    if (!online || !pending || isPending) return;
    if (!isError) {
      mutate(visits.filter((visit) => !visit.synced));
      return;
    }
    // Delay automatic retries after a failure to avoid a tight retry loop.
    const timer = setTimeout(
      () => mutate(visits.filter((visit) => !visit.synced)),
      15000,
    );
    return () => clearTimeout(timer);
  }, [online, pending, isPending, isError, mutate, visits]);
  return {
    online,
    pending,
    isPending,
    isError,
    retry: () => mutate(visits.filter((visit) => !visit.synced)),
  };
}
