import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { TodayScreen, LogVisitScreen } from "@/features/visits";
import { useNavigationTheme } from "@/theme";
import type { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

const screenOptions = { headerShown: false };

export default function AppNavigator() {
  const navigationTheme = useNavigationTheme();

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator screenOptions={screenOptions}>
        <Stack.Screen name="Today" component={TodayScreen} />
        <Stack.Screen name="LogVisit" component={LogVisitScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
