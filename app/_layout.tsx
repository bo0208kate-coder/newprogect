import { Stack } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <View style={{ flex: 1, backgroundColor: "#fff", padding: 24, justifyContent: "center" }}>
      <Text style={{ fontSize: 22, fontWeight: "800", color: "#111111" }}>表示で問題が起きました</Text>
      <Text style={{ fontSize: 14, color: "#666666", marginTop: 12, lineHeight: 21 }}>
        保存データは端末内に残っています。再読み込みしても直らない場合は、設定タブのバックアップを書き出してからデータリセットを試してください。
      </Text>
      <Text style={{ fontSize: 12, color: "#666666", marginTop: 12 }}>{error.message}</Text>
      <Pressable onPress={retry} accessibilityRole="button" accessibilityLabel="再読み込み" style={{ backgroundColor: "#111111", paddingVertical: 14, alignItems: "center", marginTop: 24 }}>
        <Text style={{ color: "#b6e61e", fontSize: 15, fontWeight: "800" }}>再読み込み</Text>
      </Pressable>
    </View>
  );
}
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
        <Stack.Screen name="idol/[id]" />
        <Stack.Screen name="help" />
      </Stack>
    </AppProvider>
  );
}
