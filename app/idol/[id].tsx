import React, { useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useApp } from "../../src/lib/store";
import { targetGenderLabel } from "../../src/lib/types";
import { EmptyNote, INK, PhotoBlock, shared } from "../../src/components/ui";
import { CoordRow } from "../../src/components/coord-row";
import { filterByGender } from "../../src/lib/coords";

export default function IdolDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { idols, coords: allCoords, addAutoCoords, settings } = useApp();
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [generating, setGenerating] = useState(false);
  const idol = idols.find((i) => i.id === id);
  if (!idol) return (
    <View style={shared.inner}>
      <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="戻る"><Text style={shared.link}>← 戻る</Text></Pressable>
      <EmptyNote text="アイドルが見つかりません。削除された可能性があります。" actionLabel="アイドル一覧へ" onAction={() => router.push("/(tabs)/idols")} />
    </View>
  );
  const mine = filterByGender(allCoords.filter((c) => c.idolId === idol.id), settings.gender, idols);
  return (
    <ScrollView style={shared.page}>
      <PhotoBlock uri={idol.photoUrl} label={`${idol.name}（${idol.groupName}）`} height={360} />
      <View style={shared.inner}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="戻る"><Text style={shared.link}>← 戻る</Text></Pressable>
        <Text style={[shared.title, { marginTop: 16 }]}>{idol.name}</Text>
        <Text style={shared.meta}>{idol.groupName} ・ {targetGenderLabel(idol.gender)}{idol.isSample ? " ・ サンプル" : ""} ・ コーデ{mine.length}件</Text>
        {!!idol.memo && <Text style={styles.memo}>{idol.memo}</Text>}
        {idol.photoSourceUrl
          ? <Pressable onPress={() => Linking.openURL(idol.photoSourceUrl!).catch(() => setNotice("出典ページを開けませんでした。"))}><Text style={[shared.link, { marginTop: 8 }]}>写真の出典を外部サイトで開く ↗{idol.photoSourceLabel ? `（${idol.photoSourceLabel}）` : ""}</Text></Pressable>
          : <Text style={shared.meta}>{idol.photoUrl ? "写真の出典URLは未掲載です。" : "写真はまだありません。アイドルタブで写真URLを手入力できます。"}</Text>}
        <Pressable
          disabled={generating}
          accessibilityRole="button" accessibilityLabel="おすすめコーデを自動追加"
          onPress={async () => {
            setGenerating(true);
            try {
              const r = await addAutoCoords(idol);
              setNotice(r.added > 0
                ? `おすすめコーデを${r.added}件自動追加しました${r.femaleItemShortage ? "（女性向け商品が不足のためユニセックス商品で構成）" : ""}。`
                : `おすすめコーデは追加済みです（全${r.total}件）。`);
            } finally { setGenerating(false); }
          }}
          style={styles.addBtn}>
          <Text style={styles.addText}>{generating ? "生成中…" : "おすすめコーデを自動追加"}</Text>
        </Pressable>
        {!!notice && <Text style={shared.meta}>{notice}</Text>}
        <Text style={shared.section}>{idol.name}のコーデ（{mine.length}件）</Text>
        {mine.map((c, i) => <CoordRow key={c.id} coord={c} displayRank={i + 1} />)}
        {mine.length === 0 && (
          <EmptyNote text="このアイドルのコーデはまだありません。上のボタンで自動追加するか、自分でコーデを追加できます。"
            actionLabel="＋ 自分のコーデを追加" onAction={() => router.push("/coord/new")} />
        )}
        <Text style={[shared.meta, { marginTop: 32 }]}>自動追加コーデはカタログ実商品のアレンジ提案で、本人の私服写真の再現ではありません。</Text>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  memo: { fontSize: 15, color: INK, marginTop: 12, lineHeight: 23 },
  addBtn: { borderWidth: 1, borderColor: INK, paddingVertical: 13, alignItems: "center", marginTop: 18 },
  addText: { fontSize: 14, fontWeight: "800", color: INK },
});
