import React, { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Redirect } from "expo-router";
import { useApp } from "../../src/lib/store";
import { SAMPLE_COORDS } from "../../src/data/seed";
import { SAVED_CATEGORIES, type SavedCategory } from "../../src/lib/types";
import { Chip, EmptyNote, INK, shared } from "../../src/components/ui";
import { CoordRow } from "../../src/components/coord-row";
type Tab = "すべて" | SavedCategory;
export default function Book() {
  const { ready, settings, saved, setSavedCategory, toggleSaved } = useApp();
  const [tab, setTab] = useState<Tab>("すべて");
  const rows = useMemo(() => saved
    .filter((s) => tab === "すべて" ? s.category !== "アーカイブ" : s.category === tab)
    .map((s) => ({ saved: s, coord: SAMPLE_COORDS.find((c) => c.id === s.coordId) }))
    .filter((r): r is { saved: typeof r.saved; coord: NonNullable<typeof r.coord> } => !!r.coord)
    .sort((a, b) => b.saved.savedAt - a.saved.savedAt), [saved, tab]);
  if (!ready) return <View style={styles.center}><ActivityIndicator color={INK} /><Text style={shared.meta}>読み込み中です</Text></View>;
  if (!settings.setupDone) return <Redirect href="/setup" />;
  return (
    <ScrollView style={shared.page}>
      <View style={shared.inner}>
        <Text style={shared.kicker}>MY COORD BOOK</Text>
        <Text style={shared.title}>コーデ帳</Text>
        <Text style={shared.meta}>保存したコーデを分類して整理できます。アーカイブは「探す」の一覧から隠れます。</Text>
        <View style={styles.chips}>
          {(["すべて", ...SAVED_CATEGORIES] as Tab[]).map((t) => (
            <Chip key={t} label={`${t}（${t === "すべて" ? saved.filter((s) => s.category !== "アーカイブ").length : saved.filter((s) => s.category === t).length}）`}
              on={tab === t} onPress={() => setTab(t)} />
          ))}
        </View>
        {rows.map(({ saved: s, coord }) => (
          <View key={coord.id}>
            <CoordRow coord={coord} showCategory />
            <View style={styles.chips}>
              {SAVED_CATEGORIES.map((cat) => (
                <Chip key={cat} label={cat} on={s.category === cat} onPress={() => setSavedCategory(coord.id, cat)} />
              ))}
              <Pressable onPress={() => toggleSaved(coord.id)} style={styles.remove}><Text style={shared.link}>保存を解除</Text></Pressable>
            </View>
          </View>
        ))}
        {rows.length === 0 && <EmptyNote text={tab === "アーカイブ"
          ? "アーカイブしたコーデはありません。"
          : "保存したコーデはまだありません。「探す」から保存してみてください。"} />}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" },
  chips: { flexDirection: "row", flexWrap: "wrap", marginTop: 20 },
  remove: { justifyContent: "center", paddingVertical: 9 },
});
