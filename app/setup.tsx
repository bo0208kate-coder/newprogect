import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useApp } from "../src/lib/store";
import { HeightPicker, INK, LimeButton, MUTED } from "../src/components/ui";
export default function Setup() {
  const { settings, saveSettings } = useApp();
  const [height, setHeight] = useState(settings.heightCm || 170);
  const router = useRouter();
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.inner}>
      <Text style={styles.kicker}>SETUP</Text>
      <Text style={styles.title}>まず、身長を{"\n"}教えて。</Text>
      <Text style={styles.sub}>推しの私服を、自分の身長で着るための基準です。あとから変更できます。</Text>
      <HeightPicker value={height} onChange={setHeight} />
      <View style={{ height: 24 }} />
      <LimeButton label="この身長ではじめる" onPress={async () => {
        await saveSettings({ heightCm: height, setupDone: true });
        router.replace("/");
      }} />
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#fff" }, inner: { padding: 24, paddingTop: 72 },
  kicker: { fontSize: 12, letterSpacing: 3, fontWeight: "800", fontStyle: "italic" },
  title: { fontSize: 40, fontWeight: "800", color: INK, marginTop: 12, lineHeight: 48 },
  sub: { fontSize: 14, color: MUTED, marginTop: 12, lineHeight: 21 },
});
