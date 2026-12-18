import React, { useMemo, useState } from "react";
import { Linking, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { useApp } from "../src/lib/store";
import { filterByGender, shoppingList, shoppingText } from "../src/lib/coords";
import { EmptyNote, INK, LIME, LINE, MUTED, shared } from "../src/components/ui";

export default function Shopping() {
  const { coords: allCoords, itemStates, setItemState, settings, idols } = useApp();
  const coords = filterByGender(allCoords, settings.gender, idols);
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const entries = useMemo(() => shoppingList(coords, itemStates), [coords, itemStates]);
  const total = entries.reduce((s, e) => s + e.item.priceYen, 0);
  const text = useMemo(() => shoppingText(entries), [entries]);

  const copy = async () => {
    try {
      const nav = (globalThis as { navigator?: { clipboard?: { writeText: (t: string) => Promise<void> } } }).navigator;
      if (nav?.clipboard?.writeText) { await nav.clipboard.writeText(text); setNotice("コピーしました。"); return; }
      throw new Error("no clipboard");
    } catch {
      setNotice("自動コピーできない環境です。下のテキストを長押しで選択してコピーしてください。");
    }
  };

  return (
    <ScrollView style={shared.page}>
      <View style={shared.inner}>
        <Pressable onPress={() => router.back()}><Text style={shared.link}>← 戻る</Text></Pressable>
        <Text style={[shared.kicker, { marginTop: 20 }]}>SHOPPING LIST</Text>
        <Text style={shared.title}>買い物リスト</Text>
        <Text style={shared.meta}>コーデ詳細で「欲しい」にしたアイテムが集まります。同じ商品は1件にまとめます。</Text>
        {entries.length === 0 && <EmptyNote text="「欲しい」アイテムはまだありません。コーデ詳細でアイテムに「欲しい」を付けてください。"
          actionLabel="探す画面へ" onAction={() => router.push("/(tabs)")} />}
        {entries.map(({ item, coordTitles }) => (
          <View key={item.id} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={shared.meta}>{[item.store, item.category].filter(Boolean).join(" ・ ")}</Text>
              <Text style={shared.meta}>使うコーデ：{coordTitles.join("、")}</Text>
              <Text style={styles.price}>¥{item.priceYen.toLocaleString()}（税込）</Text>
              <View style={styles.actions}>
                {!!item.productUrl && (
                  <Pressable onPress={() => Linking.openURL(item.productUrl)} style={styles.buyBtn}>
                    <Text style={styles.buyText}>商品ページを外部サイトで開く ↗</Text>
                  </Pressable>
                )}
                <Pressable onPress={() => setItemState(item.id, "owned")} style={styles.subBtn}><Text style={styles.subText}>買った（持っている）</Text></Pressable>
                <Pressable onPress={() => setItemState(item.id, null)} style={styles.subBtn}><Text style={styles.subText}>外す</Text></Pressable>
              </View>
            </View>
          </View>
        ))}
        {entries.length > 0 && (
          <>
            <Text style={styles.total}>合計 ¥{total.toLocaleString()}（税込・{entries.length}件）</Text>
            <View style={styles.actions}>
              <Pressable onPress={copy} style={styles.copyBtn}><Text style={styles.copyText}>リストをコピー</Text></Pressable>
              <Pressable onPress={() => Share.share({ message: text }).catch(() => {})} style={styles.subBtn}><Text style={styles.subText}>共有する</Text></Pressable>
            </View>
            {!!notice && <Text style={styles.notice}>{notice}</Text>}
            <TextInput style={styles.textBox} value={text} multiline editable={false} selectTextOnFocus />
          </>
        )}
        <Text style={[shared.meta, { marginTop: 24 }]}>価格・在庫は変わることがあります。</Text>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: "row", borderTopWidth: 1, borderColor: LINE, paddingVertical: 16 },
  name: { fontSize: 16, fontWeight: "700", color: INK },
  price: { fontSize: 18, fontWeight: "800", fontStyle: "italic", marginTop: 6, color: INK },
  actions: { flexDirection: "row", flexWrap: "wrap", marginTop: 12 },
  buyBtn: { backgroundColor: INK, paddingHorizontal: 14, paddingVertical: 10, marginRight: 8, marginBottom: 8 },
  buyText: { color: LIME, fontSize: 13, fontWeight: "800" },
  subBtn: { borderWidth: 1, borderColor: INK, paddingHorizontal: 14, paddingVertical: 10, marginRight: 8, marginBottom: 8 },
  subText: { fontSize: 13, fontWeight: "700", color: INK },
  total: { fontSize: 22, fontWeight: "800", color: INK, marginTop: 20 },
  copyBtn: { backgroundColor: LIME, paddingHorizontal: 16, paddingVertical: 12, marginRight: 8, marginBottom: 8 },
  copyText: { fontSize: 14, fontWeight: "800", color: INK },
  notice: { fontSize: 13, color: MUTED, marginTop: 6 },
  textBox: { borderWidth: 1, borderColor: LINE, padding: 14, fontSize: 14, color: INK, marginTop: 16, minHeight: 120, textAlignVertical: "top" },
});
