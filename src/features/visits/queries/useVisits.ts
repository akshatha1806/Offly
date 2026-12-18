import { useQuery } from "@tanstack/react-query";
import { readVisits } from "../services/visitService";
import { visitKeys } from "./visitKeys";
export function useVisits(day = new Date()) {
  const start = new Date(day).setHours(0, 0, 0, 0);
  const end = new Date(day).setHours(24, 0, 0, 0);
  return useQuery({
    queryKey: visitKeys.day(start, end),
    queryFn: () => readVisits(start, end),
    networkMode: "always",
    staleTime: 0,
  });
}
