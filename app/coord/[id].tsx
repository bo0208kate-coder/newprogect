import React from "react";
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SAMPLE_COORDS } from "../../src/data/seed";
import { COORD_IMAGES, ITEM_IMAGES } from "../../src/data/assets";
import { useApp } from "../../src/lib/store";
import { recommendedSize } from "../../src/lib/storage";
import { INK, LIME, LINE, MUTED, PhotoBlock } from "../../src/components/ui";
export default function CoordDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { settings, idols } = useApp();
  const router = useRouter();
  const coord = SAMPLE_COORDS.find((c) => c.id === id);
  if (!coord) return <View style={styles.inner}><Text>コーデが見つかりません</Text></View>;
  const idol = idols.find((i) => i.id === coord.idolId);
  const total = coord.items.reduce((s, i) => s + i.priceYen, 0);
  const bar = (label: string, v: number, max: number) => (
    <View style={styles.barRow}>
      <Text style={styles.barLabel}>{label}</Text>
      <View style={styles.barTrack}><View style={[styles.barFill, { width: `${(v / max) * 100}%` }]} /></View>
      <Text style={styles.barNum}>{v}/{max}</Text>
    </View>
  );
  return (
    <ScrollView style={styles.page}>
      <PhotoBlock source={coord.photoAssetKey ? COORD_IMAGES[coord.photoAssetKey] : undefined} uri={coord.photoUrl} label={`${idol?.name ?? ""} — ${coord.title}`} height={420} />
      <View style={styles.inner}>
        <Pressable onPress={() => router.back()}><Text style={styles.link}>← ランキングへ戻る</Text></Pressable>
        <Text style={styles.rank}>No.{coord.rankOrder} / {coord.total}点</Text>
        <Text style={styles.title}>{coord.title}</Text>
        <Text style={styles.meta}>{idol?.name}（{idol?.groupName}） ・ {coord.season} ・ {coord.scene}</Text>
        <Text style={styles.meta}>写真の種類：{coord.sourceKind}</Text>
        {coord.sourceUrl
          ? <Pressable onPress={() => Linking.openURL(coord.sourceUrl!)}><Text style={styles.link}>写真の出典を開く</Text></Pressable>
          : <Text style={styles.meta}>出典URLはカタログ移植時に掲載する。</Text>}
        {!!coord.note && <Text style={styles.note}>{coord.note}</Text>}
        <Text style={styles.section}>採点内訳</Text>
        {bar("身長映え", coord.scoreFit, 40)}
        {bar("コスパ", coord.scoreCospa, 30)}
        {bar("着回し", coord.scoreMawashi, 30)}
        <Text style={styles.section}>再現アイテム（{settings.heightCm}cm向け）</Text>
        {coord.items.length === 0 && <Text style={styles.meta}>商品カタログは移植待ちや。写真と商品画像の色・明度チェックを通してから、実物画像・正式名・税込価格・直リンクを載せる。</Text>}
        {coord.items.map((item) => (
          <View key={item.id} style={styles.item}>
            {item.imageAssetKey && ITEM_IMAGES[item.imageAssetKey] ? <Image source={ITEM_IMAGES[item.imageAssetKey]} style={styles.itemImg} resizeMode="cover" /> : item.imageUrl ? <Image source={{ uri: item.imageUrl }} style={styles.itemImg} /> : <View style={[styles.itemImg, styles.itemPlaceholder]} />}
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{item.name}{item.isArrange ? "（アレンジ提案）" : ""}</Text>
              <Text style={styles.meta}>{item.store} ・ {item.color} ・ おすすめサイズ {recommendedSize(item.baseSize173, settings.heightCm)}</Text>
              <Text style={styles.price}>¥{item.priceYen.toLocaleString()}（税込）</Text>
              <Text style={styles.meta}>価格確認日：{item.priceCheckedOn}</Text>
              <Pressable onPress={() => Linking.openURL(item.productUrl)}><Text style={styles.link}>商品ページを開く</Text></Pressable>
            </View>
          </View>
        ))}
        {coord.items.length > 0 && <Text style={styles.total}>合計 ¥{total.toLocaleString()}（税込）</Text>}
        <Text style={[styles.meta, { marginVertical: 32 }]}>価格・在庫は変わることがある。</Text>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#fff" }, inner: { padding: 24 },
  rank: { fontSize: 14, fontWeight: "800", fontStyle: "italic", marginTop: 16 },
  title: { fontSize: 28, fontWeight: "800", color: INK, marginTop: 6, lineHeight: 36 },
  meta: { fontSize: 13, color: MUTED, marginTop: 6, lineHeight: 19 },
  note: { fontSize: 15, color: INK, marginTop: 14, lineHeight: 23 },
  section: { fontSize: 20, fontWeight: "800", color: INK, marginTop: 32, marginBottom: 12 },
  link: { fontSize: 14, fontWeight: "700", textDecorationLine: "underline", color: INK, marginTop: 8 },
  barRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  barLabel: { width: 76, fontSize: 14, fontWeight: "700" },
  barTrack: { flex: 1, height: 10, backgroundColor: LINE },
  barFill: { height: 10, backgroundColor: LIME },
  barNum: { width: 56, textAlign: "right", fontWeight: "800", fontStyle: "italic" },
  item: { flexDirection: "row", borderTopWidth: 1, borderColor: LINE, paddingVertical: 16 },
  itemImg: { width: 88, height: 110, marginRight: 16 },
  itemPlaceholder: { backgroundColor: INK },
  itemName: { fontSize: 16, fontWeight: "700", color: INK },
  price: { fontSize: 18, fontWeight: "800", fontStyle: "italic", marginTop: 6 },
  total: { fontSize: 20, fontWeight: "800", marginTop: 16 },
});
