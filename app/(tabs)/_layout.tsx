import React from "react";
import { Tabs } from "expo-router";
import { INK, LIME, LINE, MUTED } from "../../src/components/ui";
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: INK,
      tabBarInactiveTintColor: MUTED,
      tabBarStyle: { borderTopColor: LINE, backgroundColor: "#fff", height: 64, paddingBottom: 10, paddingTop: 8 },
      tabBarLabelStyle: { fontSize: 13, fontWeight: "700" },
      tabBarActiveBackgroundColor: LIME,
    }}>
      <Tabs.Screen name="index" options={{ title: "探す" }} />
      <Tabs.Screen name="book" options={{ title: "コーデ帳" }} />
      <Tabs.Screen name="idols" options={{ title: "アイドル" }} />
      <Tabs.Screen name="settings" options={{ title: "設定" }} />
    </Tabs>
  );
}
