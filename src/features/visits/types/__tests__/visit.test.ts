import { visitForm } from "../visit.types";
it("requires nonblank shop and outcome", () => {
  for (const field of ["shop", "outcome"])
    expect(
      visitForm.safeParse({
        shop: "Store",
        outcome: "Closed",
        note: "",
        [field]: " ",
      }).success,
    ).toBe(false);
});
