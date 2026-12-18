import React from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { useApp } from "../../src/lib/store";
import { HeightPicker, INK, LimeButton, shared } from "../../src/components/ui";
export default function Settings() {
  const { ready, loadError, settings, saveSettings, saved, itemStates, compareIds } = useApp();
  const router = useRouter();
  if (!ready) return <View style={styles.center}><ActivityIndicator color={INK} /><Text style={shared.meta}>読み込み中です</Text></View>;
  if (!settings.setupDone) return <Redirect href="/setup" />;
  return (
    <ScrollView style={shared.page}>
      <View style={shared.inner}>
        <Text style={shared.kicker}>SETTINGS</Text>
        <Text style={shared.title}>設定</Text>
        {!!loadError && <Text style={styles.error}>{loadError}</Text>}
        <Text style={shared.section}>身長</Text>
        <Text style={shared.meta}>おすすめサイズの表示に使います。変更は自動で保存されます。</Text>
        <HeightPicker value={settings.heightCm} onChange={(h) => saveSettings({ heightCm: h, setupDone: true })} />
        <Text style={shared.section}>保存データ</Text>
        <Text style={shared.meta}>
          保存したコーデ {saved.length}件 ・ 手持ち/欲しい {Object.keys(itemStates).length}件 ・ 比較対象 {compareIds.length}件
        </Text>
        <Text style={shared.meta}>すべて端末内に保存されます。ログインは不要です。</Text>
        <View style={{ height: 24 }} />
        <LimeButton label="初期設定をやり直す" onPress={() => router.push("/setup")} />
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" },
  error: { fontSize: 13, color: "#b00020", marginTop: 10 },
});
