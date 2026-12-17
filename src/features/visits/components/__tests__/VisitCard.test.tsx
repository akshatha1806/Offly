import { render, screen } from "@testing-library/react-native";
import VisitCard from "../VisitCard";
it("shows the note and confirmed status", async () => {
  await render(
    <VisitCard
      visit={{
        id: "1",
        shop: "Store",
        outcome: "Closed",
        note: "Return tomorrow",
        createdAt: Date.now(),
        synced: true,
      }}
    />,
  );
  expect(screen.getByText("Return tomorrow")).toBeOnTheScreen();
  expect(screen.getByText("Synced")).toBeOnTheScreen();
});
