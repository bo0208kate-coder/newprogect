import React, { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { useApp } from "../../src/lib/store";
import { SAVED_CATEGORIES, type SavedCategory } from "../../src/lib/types";
import { Chip, EmptyNote, INK, shared } from "../../src/components/ui";
import { CoordRow } from "../../src/components/coord-row";
import { filterByGender } from "../../src/lib/coords";
type Tab = "すべて" | SavedCategory;
export default function Book() {
  const { ready, settings, saved, setSavedCategory, toggleSaved, coords: allCoordsRaw, itemStates, bookmarks, idols, wardrobe } = useApp();
  const allCoords = filterByGender(allCoordsRaw, settings.gender, idols);
  const router = useRouter();
  const wantCount = useMemo(() => new Set(allCoords.flatMap((c) => c.items.filter((i) => itemStates[i.id] === "want").map((i) => i.id))).size, [allCoords, itemStates]);
  const [tab, setTab] = useState<Tab>("すべて");
  const rows = useMemo(() => saved
    .filter((s) => tab === "すべて" ? s.category !== "アーカイブ" : s.category === tab)
    .map((s) => ({ saved: s, coord: allCoords.find((c) => c.id === s.coordId) }))
    .filter((r): r is { saved: typeof r.saved; coord: NonNullable<typeof r.coord> } => !!r.coord)
    .sort((a, b) => b.saved.savedAt - a.saved.savedAt), [saved, tab, allCoords]);
  if (!ready) return <View style={styles.center}><ActivityIndicator color={INK} /><Text style={shared.meta}>読み込み中です</Text></View>;
  if (!settings.setupDone) return <Redirect href="/setup" />;
  return (
    <ScrollView style={shared.page}>
      <View style={shared.inner}>
        <Text style={shared.kicker}>MY COORD BOOK</Text>
        <Text style={shared.title}>コーデ帳</Text>
        <Text style={shared.meta}>保存したコーデを分類して整理できます。アーカイブは「探す」の一覧から隠れます。</Text>
        <View style={styles.links}>
          <Pressable onPress={() => router.push("/shopping")} style={styles.linkBtn}><Text style={styles.linkText}>買い物リスト（{wantCount}件）</Text></Pressable>
          <Pressable onPress={() => router.push("/bookmarks")} style={styles.linkBtn}><Text style={styles.linkText}>ブックマーク（{bookmarks.length}件）</Text></Pressable>
          <Pressable onPress={() => router.push("/coord/new")} style={styles.linkBtn}><Text style={styles.linkText}>＋ コーデを追加</Text></Pressable>
          <Pressable onPress={() => router.push("/wardrobe")} style={styles.linkBtn}><Text style={styles.linkText}>手持ち服（{wardrobe.length}件）</Text></Pressable>
        </View>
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
          : settings.gender === "female"
            ? "女性向け＋ユニセックスで保存したコーデはまだありません。アイドルを選ぶとおすすめコーデが自動追加されます。"
            : "保存したコーデはまだありません。「探す」から保存してみてください。"}
          actionLabel={settings.gender === "female" ? "アイドルを選んでコーデを自動追加" : "探す画面へ"}
          onAction={() => router.push(settings.gender === "female" ? "/(tabs)/idols" : "/(tabs)")} />}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" },
  chips: { flexDirection: "row", flexWrap: "wrap", marginTop: 20 },
  remove: { justifyContent: "center", paddingVertical: 9 },
  links: { flexDirection: "row", flexWrap: "wrap", marginTop: 18 },
  linkBtn: { backgroundColor: "#111111", paddingHorizontal: 14, paddingVertical: 11, marginRight: 8, marginBottom: 8 },
  linkText: { color: "#b6e61e", fontSize: 13, fontWeight: "800" },
});
