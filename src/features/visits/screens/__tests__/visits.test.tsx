import { fireEvent, screen } from "@testing-library/react-native";
import storage from "@react-native-async-storage/async-storage";
import AppNavigator from "@/navigation/AppNavigator";
import { renderWithProviders } from "@/test-utils/renderWithProviders";
it("logs a visit offline and restores it with a fresh query client", async () => {
  await storage.clear();
  const app = await renderWithProviders(<AppNavigator />);
  await fireEvent.press(screen.getByText("Log a visit"));
  await fireEvent.changeText(
    await screen.findByLabelText("Shop name"),
    "Corner shop",
  );
  await fireEvent.changeText(screen.getByLabelText("Outcome"), "Closed");
  await fireEvent.press(screen.getByText("Save visit"));
  expect(await screen.findByText("Corner shop")).toBeOnTheScreen();
  await app.unmount();
  await renderWithProviders(<AppNavigator />);
  expect(await screen.findByText("Pending")).toBeOnTheScreen();
  expect(screen.getByText("Corner shop")).toBeOnTheScreen();
});
