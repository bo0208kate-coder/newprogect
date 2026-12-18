import { Stack } from "expo-router";
import { AppProvider } from "../src/lib/store";
export default function Layout() {
  return (
    <AppProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AppProvider>
  );
}
