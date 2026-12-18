import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useApp } from "../src/lib/store";
import { GenderPicker, HeightPicker, INK, LimeButton, MUTED } from "../src/components/ui";
import type { GenderSetting } from "../src/lib/types";
export default function Setup() {
  const { settings, saveSettings } = useApp();
  const [height, setHeight] = useState(settings.heightCm || 170);
  const [gender, setGender] = useState<GenderSetting>(settings.gender ?? "none");
  const router = useRouter();
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.inner}>
      <Text style={styles.kicker}>SETUP</Text>
      <Text style={styles.title}>まず、性別と{"\n"}身長を教えて。</Text>
      <Text style={styles.sub}>性別に合わせて、コーデやおすすめアイドルの優先順位が変わります。推しの私服を、自分の身長で着るための基準です。あとから変更できます。</Text>
      <Text style={styles.label}>性別</Text>
      <GenderPicker value={gender} onChange={setGender} />
      <Text style={styles.label}>身長</Text>
      <HeightPicker value={height} onChange={setHeight} />
      <View style={{ height: 24 }} />
      <LimeButton label="この設定ではじめる" onPress={async () => {
        await saveSettings({ heightCm: height, setupDone: true, gender });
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
  label: { fontSize: 13, fontWeight: "800", color: MUTED, marginTop: 24, marginBottom: 10 },
});
