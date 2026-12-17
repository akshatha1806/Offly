import * as visits from "..";
it("exposes only screens at runtime", () =>
  expect(Object.keys(visits).sort()).toEqual([
    "LogVisitScreen",
    "TodayScreen",
  ]));
