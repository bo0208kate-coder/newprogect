import React from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useApp } from "../src/lib/store";
import { COORD_IMAGES } from "../src/data/assets";
import { filterByGender, ownedCount, remainingYen, totalYen } from "../src/lib/coords";
import { recommendedSize } from "../src/lib/storage";
import { EmptyNote, INK, LIME, LINE, MUTED, shared } from "../src/components/ui";
export default function Compare() {
  const { settings, idols, itemStates, compareIds, toggleCompare, clearCompare, coords: allCoords } = useApp();
  const router = useRouter();
  const all = compareIds.map((id) => allCoords.find((c) => c.id === id)).filter((c): c is NonNullable<typeof c> => !!c);
  const coords = filterByGender(all, settings.gender, idols);
  const hiddenCount = all.length - coords.length;
  return (
    <ScrollView style={shared.page}>
      <View style={shared.inner}>
        <Pressable onPress={() => router.back()}><Text style={shared.link}>← 戻る</Text></Pressable>
        <Text style={[shared.kicker, { marginTop: 20 }]}>COMPARE</Text>
        <Text style={shared.title}>コーデ比較</Text>
        <Text style={shared.meta}>最大3件まで並べて比べられます（身長 {settings.heightCm}cm 基準）。</Text>
        {hiddenCount > 0 && <Text style={shared.meta}>性別設定に合わない比較対象{hiddenCount}件は表示していません。</Text>}
        {coords.length === 0 && <EmptyNote text="比較対象がありません。「探す」の一覧から「比較」を押して追加してください。"
          actionLabel="探す画面へ" onAction={() => router.push("/(tabs)")} />}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 24 }}>
          <View style={{ flexDirection: "row" }}>
            {coords.map((c) => {
              const idol = idols.find((i) => i.id === c.idolId);
              return (
                <View key={c.id} style={styles.col}>
                  <Pressable onPress={() => router.push(`/coord/${c.id}`)}>
                    {c.photoAssetKey && COORD_IMAGES[c.photoAssetKey]
                      ? <Image source={COORD_IMAGES[c.photoAssetKey]} style={styles.photo} />
                      : c.photoUrl ? <Image source={{ uri: c.photoUrl }} style={styles.photo} />
                      : <View style={[styles.photo, { backgroundColor: INK }]} />}
                    <Text style={styles.colTitle}>{c.title}</Text>
                  </Pressable>
                  <Text style={styles.cell}>アイドル：{idol?.name ?? ""}（{idol?.groupName ?? ""}）</Text>
                  <Text style={styles.cell}>季節 / シーン：{c.season} / {c.scene}</Text>
                  {c.isUser ? <Text style={styles.cell}>自分で登録したコーデ</Text> : <Text style={styles.cell}>総合：{c.total}点（身長映え {c.scoreFit}/40・コスパ {c.scoreCospa}/30・着回し {c.scoreMawashi}/30）</Text>}
                  <Text style={styles.cell}>手持ち：{ownedCount(c, itemStates)}/{c.items.length}件</Text>
                  <Text style={styles.cell}>合計：¥{totalYen(c).toLocaleString()}（税込）</Text>
                  <Text style={styles.cell}>あと買う分：¥{remainingYen(c, itemStates).toLocaleString()}</Text>
                  <Text style={[styles.cell, styles.head]}>アイテム</Text>
                  {c.items.map((i) => (
                    <Text key={i.id} style={styles.cell}>
                      ・{i.name}（{i.category}）¥{i.priceYen.toLocaleString()} / {recommendedSize(i.baseSize173, settings.heightCm, settings.gender)}
                      {itemStates[i.id] === "owned" ? " / 持っている" : itemStates[i.id] === "want" ? " / 欲しい" : ""}
                    </Text>
                  ))}
                  <Pressable onPress={() => toggleCompare(c.id)} style={styles.remove}><Text style={styles.removeText}>比較から外す</Text></Pressable>
                </View>
              );
            })}
          </View>
        </ScrollView>
        {coords.length > 0 && <Pressable onPress={clearCompare}><Text style={[shared.link, { marginTop: 20 }]}>比較をすべて解除する</Text></Pressable>}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  col: { width: 240, marginRight: 20, borderTopWidth: 2, borderColor: INK, paddingTop: 14 },
  photo: { width: 240, height: 300 },
  colTitle: { fontSize: 18, fontWeight: "800", color: INK, marginTop: 12, lineHeight: 25 },
  cell: { fontSize: 13, color: INK, marginTop: 10, lineHeight: 19 },
  head: { fontWeight: "800", color: MUTED, marginTop: 18 },
  remove: { borderWidth: 1, borderColor: INK, paddingVertical: 10, alignItems: "center", marginTop: 18 },
  removeText: { fontSize: 13, fontWeight: "700", color: INK },
});
