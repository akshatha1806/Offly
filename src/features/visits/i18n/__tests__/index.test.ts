import { visitTranslations } from "..";
it("translates every label", () =>
  expect(Object.keys(visitTranslations.hi).sort()).toEqual(
    Object.keys(visitTranslations.en).sort(),
  ));
