import { act, renderHook } from "@testing-library/react-native";
import { useVisitForm } from "../useVisitForm";
it("shows errors after submission", async () => {
  const { result } = await renderHook(useVisitForm);
  await act(async () => {
    result.current.submit();
  });
  expect(result.current.field("shop").error).toBe("This field is required");
});
