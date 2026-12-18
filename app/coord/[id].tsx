import React, { useEffect, useState } from "react";
import { Image, Linking, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { COORD_IMAGES, ITEM_IMAGES } from "../../src/data/assets";
import { useApp } from "../../src/lib/store";
import { recommendedSize } from "../../src/lib/storage";
import { coordTargetGender, filterByGender, ownedCount, priceStaleLabel, sortCoords, totalYen } from "../../src/lib/coords";
import { findSubstitute, remainingYenWithSubstitutes, substitutedCount } from "../../src/lib/wardrobe";
import { SAVED_CATEGORIES, genderLabel, targetGenderLabel } from "../../src/lib/types";
import { Chip, INK, LIME, LINE, MUTED, PhotoBlock, shared } from "../../src/components/ui";
export default function CoordDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { settings, idols, itemStates, setItemState, isSaved, savedCategory, toggleSaved, setSavedCategory, compareIds, toggleCompare, coords: allCoords, saved, wearLogs, addWearLog, removeWearLog, coordMetas, setCoordMeta, recordView, wardrobe, substitutes, setSubstitute } = useApp();
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [wearMemo, setWearMemo] = useState("");
  const [metaMemo, setMetaMemo] = useState<string | null>(null);
  const [metaTags, setMetaTags] = useState<string | null>(null);
  useEffect(() => { if (id) recordView(id); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const coord = allCoords.find((c) => c.id === id);
  const myWearLogs = wearLogs.filter((w) => w.coordId === id);
  if (!coord) return (
    <View style={styles.inner}>
      <Pressable onPress={() => router.back()}><Text style={shared.link}>← 戻る</Text></Pressable>
      <Text style={[shared.meta, { marginTop: 20 }]}>コーデが見つかりません。</Text>
    </View>
  );
  const idol = idols.find((i) => i.id === coord.idolId);
  // 順位は性別設定で表示されるコーデの中で1位から振り直す（全体順位は出さない）
  const archivedIds = new Set(saved.filter((s) => s.category === "アーカイブ").map((s) => s.coordId));
  const rankedVisible = sortCoords(filterByGender(allCoords.filter((c) => !archivedIds.has(c.id)), settings.gender, idols), "rank", itemStates, settings.gender, idols);
  const displayRank = rankedVisible.findIndex((c) => c.id === coord.id) + 1;
  const inCompare = compareIds.includes(coord.id);
  const bar = (label: string, v: number, max: number) => (
    <View style={styles.barRow}>
      <Text style={styles.barLabel}>{label}</Text>
      <View style={styles.barTrack}><View style={[styles.barFill, { width: `${(v / max) * 100}%` }]} /></View>
      <Text style={styles.barNum}>{v}/{max}</Text>
    </View>
  );
  return (
    <ScrollView style={shared.page}>
      <PhotoBlock source={coord.photoAssetKey ? COORD_IMAGES[coord.photoAssetKey] : undefined} uri={coord.photoUrl} label={`${idol?.name ?? ""} — ${coord.title}`} height={420} />
      <View style={styles.inner}>
        <Pressable onPress={() => router.back()}><Text style={shared.link}>← 戻る</Text></Pressable>
        <Text style={styles.rank}>{coord.isAuto ? "おすすめコーデ（アレンジ提案）" : coord.isUser ? "MY COORD（自分で登録）" : displayRank > 0 ? `No.${displayRank} / ${coord.total}点` : `${coord.total}点`}</Text>
        <Text style={styles.title}>{coord.title}</Text>
        <Text style={shared.meta}>{idol?.name}（{idol?.groupName}） ・ {targetGenderLabel(coordTargetGender(coord, idols))} ・ {coord.season} ・ {coord.scene}</Text>
        {!!idol && <Pressable onPress={() => router.push(`/idol/${idol.id}`)} accessibilityRole="button" accessibilityLabel={`${idol.name}の詳細を開く`}><Text style={[shared.link, { marginTop: 8 }]}>{idol.name}のコーデをもっと見る</Text></Pressable>}
        <Text style={shared.meta}>{coord.isAuto ? `種類：${coord.sourceKind}（本人の私服写真ではありません）` : `写真の種類：${coord.sourceKind}`}</Text>
        {coord.isUser && (
          <Pressable onPress={() => router.push(`/coord/new?id=${coord.id}`)}><Text style={[shared.link, { marginTop: 8 }]}>このコーデを編集・削除する</Text></Pressable>
        )}
        {coord.sourceUrl
          ? <Pressable onPress={() => Linking.openURL(coord.sourceUrl!)}><Text style={[shared.link, { marginTop: 8 }]}>写真の出典を外部サイトで開く ↗</Text></Pressable>
          : <Text style={shared.meta}>{coord.isAuto ? "写真の出典はありません（アレンジ提案のため）。商品の価格・リンクは下の各商品ページで確認できます。" : "出典URLは未掲載です。"}</Text>}
        {!!coord.note && <Text style={styles.note}>{coord.note}</Text>}
        <View style={styles.actions}>
          <Pressable onPress={() => toggleSaved(coord.id)} style={[styles.act, isSaved(coord.id) && styles.actOn]}>
            <Text style={[styles.actText, isSaved(coord.id) && styles.actTextOn]}>{isSaved(coord.id) ? "保存済み（解除）" : "コーデ帳に保存"}</Text>
          </Pressable>
          <Pressable onPress={async () => { const ok = await toggleCompare(coord.id); setNotice(ok ? "" : "比較は最大3件までです。どれかを外してください。"); }}
            style={[styles.act, inCompare && styles.actOn]}>
            <Text style={[styles.actText, inCompare && styles.actTextOn]}>{inCompare ? "比較中（外す）" : "比較に追加"}</Text>
          </Pressable>
          {compareIds.length > 0 && (
            <Pressable onPress={() => router.push("/compare")} style={styles.act}><Text style={styles.actText}>比較を見る（{compareIds.length}）</Text></Pressable>
          )}
          <Pressable accessibilityRole="button" accessibilityLabel="このコーデを共有" style={styles.act}
            onPress={async () => {
              const lines = [
                `${coord.title}（${idol?.name ?? ""}）`,
                `${coord.season} ・ ${coord.scene} ・ 合計 ¥${totalYen(coord).toLocaleString()}（税込）`,
                ...coord.items.map((i) => `・${i.name} ¥${i.priceYen.toLocaleString()}${i.productUrl ? `\n  ${i.productUrl}` : ""}`),
              ];
              try { await Share.share({ message: lines.join("\n") }); }
              catch { setNotice("共有を開けませんでした。"); }
            }}>
            <Text style={styles.actText}>共有する</Text>
          </Pressable>
        </View>
        {!!notice && <Text style={styles.notice}>{notice}</Text>}
        {isSaved(coord.id) && (
          <>
            <Text style={styles.filterLabel}>分類</Text>
            <View style={styles.chips}>
              {SAVED_CATEGORIES.map((cat) => (
                <Chip key={cat} label={cat} on={savedCategory(coord.id) === cat} onPress={() => setSavedCategory(coord.id, cat)} />
              ))}
            </View>
          </>
        )}
        {!coord.isUser && (
          <>
            <Text style={shared.section}>採点内訳</Text>
            {bar("身長映え", coord.scoreFit, 40)}
            {bar("コスパ", coord.scoreCospa, 30)}
            {bar("着回し", coord.scoreMawashi, 30)}
          </>
        )}
        <Text style={shared.section}>{coord.isAuto ? "使用アイテム（カタログ実商品）" : "再現アイテム"}（{genderLabel(settings.gender)}・{settings.heightCm}cm向け）</Text>
        {settings.gender === "female" && <Text style={shared.meta}>おすすめサイズは女性設定に合わせて、基準より1サイズ下げて表示しています。</Text>}
        <Text style={shared.meta}>手持ち {ownedCount(coord, itemStates)}/{coord.items.length}件{substitutedCount(coord, itemStates, substitutes) > 0 ? ` ・ 手持ち服で代用 ${substitutedCount(coord, itemStates, substitutes)}件` : ""} ・ あと買う分 ¥{remainingYenWithSubstitutes(coord, itemStates, substitutes).toLocaleString()}（税込）</Text>
        {wardrobe.length === 0 && (
          <Pressable onPress={() => router.push("/wardrobe")} accessibilityRole="button" accessibilityLabel="手持ち服を登録する">
            <Text style={[shared.link, { marginTop: 8 }]}>自分の服を登録すると、代用できるアイテムが分かります</Text>
          </Pressable>
        )}
        {coord.items.length === 0 && <Text style={shared.meta}>商品情報は未掲載です。写真と商品画像の色・明度チェックを通してから掲載します。</Text>}
        {coord.items.map((item) => {
          const state = itemStates[item.id];
          const substitute = state === "owned" ? null : findSubstitute(item, wardrobe);
          const substituting = !!substitutes[item.id];
          return (
            <View key={item.id} style={styles.item}>
              {item.imageAssetKey && ITEM_IMAGES[item.imageAssetKey] ? <Image source={ITEM_IMAGES[item.imageAssetKey]} style={styles.itemImg} resizeMode="cover" /> : item.imageUrl ? <Image source={{ uri: item.imageUrl }} style={styles.itemImg} /> : <View style={[styles.itemImg, styles.itemPlaceholder]} />}
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{item.name}{item.isArrange ? "（アレンジ提案）" : ""}</Text>
                <Text style={shared.meta}>{[item.store, item.category, item.color].filter(Boolean).join(" ・ ")}{coord.isUser ? "" : ` ・ ${targetGenderLabel(item.targetGender)} ・ おすすめサイズ ${recommendedSize(item.baseSize173, settings.heightCm, settings.gender)}`}</Text>
                <Text style={styles.price}>¥{item.priceYen.toLocaleString()}（税込）</Text>
                {!!item.priceCheckedOn && <Text style={shared.meta}>価格確認日：{item.priceCheckedOn}</Text>}
                {!!priceStaleLabel(item.priceCheckedOn) && <Text style={styles.stale}>{priceStaleLabel(item.priceCheckedOn)}</Text>}
                <View style={styles.chips}>
                  <Chip label="持っている" on={state === "owned"} onPress={() => setItemState(item.id, state === "owned" ? null : "owned")} />
                  <Chip label="欲しい" on={state === "want"} onPress={() => setItemState(item.id, state === "want" ? null : "want")} />
                </View>
                {!!substitute && (
                  <View style={styles.subBox}>
                    <Text style={styles.subText}>手持ちで代用可：「{substitute.wardrobe.name}」（{substitute.wardrobe.category}・{substitute.wardrobe.color}）が色・種別とも近いです。</Text>
                    <View style={styles.chips}>
                      <Chip label={substituting ? "代用中（あと買う分から除外）" : "手持ち服で代用する"}
                        on={substituting}
                        onPress={() => setSubstitute(item.id, substituting ? null : substitute.wardrobe.id)} />
                    </View>
                  </View>
                )}
                {!!item.productUrl && (
                  <Pressable onPress={() => Linking.openURL(item.productUrl).catch(() => setNotice("商品ページを開けませんでした。リンク先が変わっている可能性があります。"))} accessibilityRole="link" accessibilityLabel={`${item.name}の商品ページを外部サイトで開く`} style={styles.buyBtn}>
                    <Text style={styles.buyText}>{item.store ? `${item.store}の` : ""}商品ページを外部サイトで開く ↗</Text>
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}
        {coord.items.length > 0 && <Text style={styles.total}>合計 ¥{totalYen(coord).toLocaleString()}（税込）</Text>}
        <Text style={shared.section}>メモ・タグ</Text>
        <Text style={shared.meta}>自分のメモとタグです。検索でも使えます。端末内に保存されます。</Text>
        <TextInput style={shared.input} placeholder="メモ（例：来週のライブで着たい）" accessibilityLabel="コーデのメモ"
          value={metaMemo ?? coordMetas[coord.id]?.memo ?? ""} onChangeText={setMetaMemo} />
        <TextInput style={shared.input} placeholder="タグ（カンマ区切り。例：推し活, 黒コーデ）" accessibilityLabel="コーデのタグ"
          value={metaTags ?? (coordMetas[coord.id]?.tags ?? []).join(", ")} onChangeText={setMetaTags} />
        <Pressable accessibilityRole="button" accessibilityLabel="メモとタグを保存" style={styles.wearBtn}
          onPress={async () => {
            await setCoordMeta(coord.id, {
              memo: metaMemo ?? coordMetas[coord.id]?.memo ?? "",
              tags: (metaTags ?? (coordMetas[coord.id]?.tags ?? []).join(",")).split(/[,、]/),
            });
            setNotice("メモ・タグを保存しました。");
          }}>
          <Text style={styles.wearText}>メモ・タグを保存</Text>
        </Pressable>
        <Text style={shared.section}>着用記録（試した回数 {myWearLogs.length}回）</Text>
        <TextInput style={shared.input} placeholder="メモ（任意）例：通学で着た、サイズ感が良かった" value={wearMemo} onChangeText={setWearMemo} />
        <Pressable
          onPress={async () => {
            const d = new Date();
            const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
            await addWearLog({ id: `wear-${Date.now()}`, coordId: coord.id, date, memo: wearMemo.trim(), createdAt: Date.now() });
            setWearMemo("");
          }}
          style={styles.wearBtn}>
          <Text style={styles.wearText}>今日試したとして記録する</Text>
        </Pressable>
        {myWearLogs.map((w) => (
          <View key={w.id} style={styles.wearRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.wearDate}>{w.date}</Text>
              {!!w.memo && <Text style={shared.meta}>{w.memo}</Text>}
            </View>
            <Pressable onPress={() => removeWearLog(w.id)}><Text style={shared.link}>削除</Text></Pressable>
          </View>
        ))}
        {myWearLogs.length === 0 && <Text style={shared.meta}>まだ記録がありません。試したら記録してみてください。</Text>}
        <Text style={[shared.meta, { marginVertical: 32 }]}>価格・在庫は変わることがあります。保存・手持ち・比較の状態は端末内に保存されます。</Text>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  inner: { padding: 24, paddingBottom: 40 },
  rank: { fontSize: 14, fontWeight: "800", fontStyle: "italic", marginTop: 16, color: INK },
  title: { fontSize: 28, fontWeight: "800", color: INK, marginTop: 6, lineHeight: 36 },
  note: { fontSize: 15, color: INK, marginTop: 14, lineHeight: 23 },
  actions: { flexDirection: "row", flexWrap: "wrap", marginTop: 20 },
  act: { borderWidth: 1, borderColor: INK, paddingHorizontal: 14, paddingVertical: 10, marginRight: 8, marginBottom: 8 },
  actOn: { backgroundColor: INK },
  actText: { fontSize: 13, fontWeight: "700", color: INK },
  actTextOn: { color: LIME },
  notice: { fontSize: 13, color: "#b00020", marginTop: 4 },
  stale: { fontSize: 12, color: "#b00020", marginTop: 4, lineHeight: 17 },
  filterLabel: { fontSize: 13, fontWeight: "800", color: MUTED, marginTop: 12, marginBottom: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", marginTop: 10 },
  barRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  barLabel: { width: 76, fontSize: 14, fontWeight: "700", color: INK },
  barTrack: { flex: 1, height: 10, backgroundColor: LINE },
  barFill: { height: 10, backgroundColor: LIME },
  barNum: { width: 56, textAlign: "right", fontWeight: "800", fontStyle: "italic", color: INK },
  item: { flexDirection: "row", borderTopWidth: 1, borderColor: LINE, paddingVertical: 16 },
  itemImg: { width: 88, height: 110, marginRight: 16 },
  itemPlaceholder: { backgroundColor: INK },
  itemName: { fontSize: 16, fontWeight: "700", color: INK },
  price: { fontSize: 18, fontWeight: "800", fontStyle: "italic", marginTop: 6, color: INK },
  buyBtn: { backgroundColor: INK, paddingVertical: 12, alignItems: "center", marginTop: 12 },
  buyText: { color: LIME, fontSize: 13, fontWeight: "800" },
  total: { fontSize: 20, fontWeight: "800", marginTop: 16, color: INK },
  wearBtn: { backgroundColor: LIME, paddingVertical: 13, alignItems: "center", marginTop: 10 },
  wearText: { fontSize: 14, fontWeight: "800", color: INK },
  wearRow: { flexDirection: "row", alignItems: "center", borderTopWidth: 1, borderColor: LINE, paddingVertical: 12, marginTop: 8 },
  wearDate: { fontSize: 15, fontWeight: "800", fontStyle: "italic", color: INK },
  subBox: { borderWidth: 1, borderColor: INK, padding: 10, marginTop: 12 },
  subText: { fontSize: 13, color: INK, lineHeight: 19 },
});
