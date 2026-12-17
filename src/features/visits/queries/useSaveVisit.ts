import { useMutation, useQueryClient } from "@tanstack/react-query";
import { saveVisit } from "../services/visitService";
import { visitKeys } from "./visitKeys";
export function useSaveVisit() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: saveVisit,
    networkMode: "always",
    onSuccess: async () => {
      // Discard any read started before the save so TodayScreen reloads the new visit from storage.
      await client.cancelQueries({ queryKey: visitKeys.all });
      await client.invalidateQueries({ queryKey: visitKeys.all });
    },
  });
}
