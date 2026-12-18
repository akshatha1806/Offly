export const visitKeys = {
  all: ["visits"] as const,
  day: (start: number, end: number) => [...visitKeys.all, start, end] as const,
};
