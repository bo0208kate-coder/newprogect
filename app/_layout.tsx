import { Stack } from "expo-router";
import { AppProvider } from "../src/lib/store";
export default function Layout() {
  return (
    <AppProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="setup" />
        <Stack.Screen name="coord/[id]" />
        <Stack.Screen name="compare" />
        <Stack.Screen name="shopping" />
        <Stack.Screen name="bookmarks" />
        <Stack.Screen name="coord/new" />
      </Stack>
    </AppProvider>
  );
}
