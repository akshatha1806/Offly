import { QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { restoreSavedLanguage } from "@/i18n";
import AppNavigator from "@/navigation/AppNavigator";
import { useRefetchOnAppFocus } from "@/hooks/useRefetchOnAppFocus";
import { queryClient } from "@/services/queryClient";

restoreSavedLanguage();

export default function App() {
  useRefetchOnAppFocus();

  return (
    <QueryClientProvider client={queryClient}>
      <AppNavigator />
      <StatusBar style="auto" />
    </QueryClientProvider>
  );
}
