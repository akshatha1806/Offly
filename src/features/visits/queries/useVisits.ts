import { useQuery } from "@tanstack/react-query";
import { readVisits } from "../services/visitService";
import { visitKeys } from "./visitKeys";
export function useVisits() {
  return useQuery({
    queryKey: visitKeys.all,
    queryFn: readVisits,
    // readVisits uses AsyncStorage, so the list can load without a connection.
    networkMode: "always",
    staleTime: 0,
  });
}
