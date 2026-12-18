import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import type { Coord } from "../lib/types";
import { COORD_IMAGES } from "../data/assets";
import { useApp } from "../lib/store";
import { coordTargetGender, ownedCount, remainingYen } from "../lib/coords";
import { isNewCoord } from "../lib/auto-coords";
import { targetGenderLabel } from "../lib/types";
import { INK, LIME, LINE, MUTED } from "./ui";
// displayRank は「いま表示している一覧の中での順位」。渡されない画面では全体順位を出さない。
export function CoordRow({ coord, showCategory, displayRank }: { coord: Coord; showCategory?: boolean; displayRank?: number }) {
  const router = useRouter();
  const { idols, itemStates, isSaved, savedCategory, toggleSaved, compareIds, toggleCompare, coordMetas } = useApp();
  const idol = idols.find((i) => i.id === coord.idolId);
  const owned = ownedCount(coord, itemStates);
  const inCompare = compareIds.includes(coord.id);
  return (
    <View style={styles.row}>
      {(coord.isAuto || coord.isUser || displayRank !== undefined) && (
        <Text style={styles.rank}>{isNewCoord(coord) ? "NEW ・ " : ""}{coord.isAuto ? "おすすめ（アレンジ提案）" : coord.isUser ? "MY COORD" : `No.${displayRank}`}</Text>
      )}
      <Pressable style={styles.main} accessibilityRole="button" accessibilityLabel={`${coord.title}の詳細を開く`} onPress={() => router.push(`/coord/${coord.id}`)}>
        {coord.photoAssetKey && COORD_IMAGES[coord.photoAssetKey]
          ? <Image source={COORD_IMAGES[coord.photoAssetKey]} style={styles.thumb} />
          : coord.photoUrl ? <Image source={{ uri: coord.photoUrl }} style={styles.thumb} /> : null}
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{coord.title}</Text>
          <Text style={styles.meta}>{idol?.name ?? ""} ・ {targetGenderLabel(coordTargetGender(coord, idols))} ・ {coord.season} ・ {coord.scene}</Text>
          <Text style={styles.meta}>
            手持ち {owned}/{coord.items.length} ・ あと買う分 ¥{remainingYen(coord, itemStates).toLocaleString()}
            {showCategory && savedCategory(coord.id) ? ` ・ ${savedCategory(coord.id)}` : ""}
          </Text>
          {!!coordMetas[coord.id]?.tags?.length && <Text style={styles.meta}>{coordMetas[coord.id].tags.map((t) => `#${t}`).join(" ")}</Text>}
        </View>
        {!coord.isUser && <Text style={styles.score}>{coord.total}</Text>}
      </Pressable>
      <View style={styles.actions}>
        <Pressable onPress={() => toggleSaved(coord.id)} accessibilityRole="button" accessibilityLabel={isSaved(coord.id) ? "保存を解除" : "コーデ帳に保存"} accessibilityState={{ selected: isSaved(coord.id) }} style={[styles.act, isSaved(coord.id) && styles.actOn]}>
          <Text style={[styles.actText, isSaved(coord.id) && styles.actTextOn]}>{isSaved(coord.id) ? "保存済み" : "保存"}</Text>
        </Pressable>
        <Pressable onPress={() => toggleCompare(coord.id)} accessibilityRole="button" accessibilityLabel={inCompare ? "比較から外す" : "比較に追加"} accessibilityState={{ selected: inCompare }} style={[styles.act, inCompare && styles.actOn]}>
          <Text style={[styles.actText, inCompare && styles.actTextOn]}>{inCompare ? "比較中" : "比較"}</Text>
        </Pressable>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  row: { borderTopWidth: 1, borderColor: LINE, paddingVertical: 14 },
  main: { flexDirection: "row", alignItems: "center" },
  rank: { fontSize: 13, fontWeight: "800", fontStyle: "italic", color: MUTED },
  thumb: { width: 56, height: 72, marginRight: 14 },
  title: { fontSize: 16, fontWeight: "700", color: INK },
  meta: { fontSize: 13, color: MUTED, marginTop: 5, lineHeight: 18 },
  score: { fontSize: 22, fontWeight: "800", fontStyle: "italic", color: INK, marginLeft: 8 },
  actions: { flexDirection: "row", marginTop: 10 },
  act: { borderWidth: 1, borderColor: INK, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  actOn: { backgroundColor: INK },
  actText: { fontSize: 13, fontWeight: "700", color: INK },
  actTextOn: { color: LIME },
});
