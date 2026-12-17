import { useReducer } from "react";
import { validateForm } from "@/utils/validation";
import { visitForm, VisitInput } from "../types/visit.types";
type Action =
  { type: "edit"; field: keyof VisitInput; value: string } | { type: "submit" };
const initial = {
  values: { shop: "", outcome: "", note: "" },
  submitted: false,
};
function reducer(state: typeof initial, action: Action) {
  if (action.type === "submit") return { ...state, submitted: true };
  return {
    ...state,
    values: { ...state.values, [action.field]: action.value },
  };
}
export function useVisitForm() {
  const [{ values, submitted }, dispatch] = useReducer(reducer, initial);
  const result = validateForm(visitForm, values);
  return {
    field: (field: keyof VisitInput) => ({
      value: values[field],
      error: submitted ? result.errors[field] : undefined,
      onChangeText: (value: string) => dispatch({ type: "edit", field, value }),
    }),
    submit: () => {
      dispatch({ type: "submit" });
      return result.data;
    },
  };
}
