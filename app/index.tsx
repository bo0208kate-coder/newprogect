import React, { useMemo, useState } from "react";
import { ActivityIndicator, Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { useApp } from "../src/lib/store";
import { SAMPLE_COORDS } from "../src/data/seed";
import { COORD_IMAGES } from "../src/data/assets";
import { HeightPicker, INK, LIME, LINE, LimeButton, MUTED, PhotoBlock } from "../src/components/ui";
import { fetchIdolPhoto } from "../src/lib/photo";
import type { Idol } from "../src/lib/types";
export default function Home() {
  const { ready, settings, saveSettings, idols, addIdol, updateIdol, removeIdol } = useApp();
  const router = useRouter();
  const [filter, setFilter] = useState<string>("all");
  const [showHeight, setShowHeight] = useState(false);
  const [name, setName] = useState(""); const [group, setGroup] = useState("");
  const [memo, setMemo] = useState(""); const [photoUrl, setPhotoUrl] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<Idol | null>(null);
  const coords = useMemo(() => SAMPLE_COORDS.filter((c) => filter === "all" || c.idolId === filter), [filter]);
  const idolName = (id: string) => idols.find((i) => i.id === id)?.name ?? "";
  if (!ready) return <View style={styles.center}><ActivityIndicator color={INK} /></View>;
  if (!settings.setupDone) return <Redirect href="/setup" />;
  const top = SAMPLE_COORDS[0];
  async function register() {
    if (!name.trim()) { setStatus("名前を入れてな"); return; }
    const base: Idol = editing ?? { id: `user-${Date.now()}`, name: name.trim(), groupName: group.trim(), memo: memo.trim(), photoUrl: photoUrl.trim() || undefined, photoStatus: photoUrl.trim() ? "found" : "loading", isSample: false };
    const idol: Idol = { ...base, name: name.trim(), groupName: group.trim(), memo: memo.trim(), photoUrl: photoUrl.trim() || base.photoUrl };
    if (editing) await updateIdol(idol); else await addIdol(idol);
    setStatus("保存したで"); setEditing(null);
    if (!idol.photoUrl) {
      setStatus("写真を探してる…");
      try {
        const hit = await fetchIdolPhoto(idol.name, idol.groupName);
        if (hit) { await updateIdol({ ...idol, photoUrl: hit.photoUrl, photoSourceUrl: hit.sourceUrl, photoSourceLabel: hit.label, photoStatus: "found" }); setStatus("写真を自動で付けたで"); }
        else { await updateIdol({ ...idol, photoStatus: "not_found" }); setStatus("写真が見つかりませんでした。写真URLを手入力してください"); }
      } catch { await updateIdol({ ...idol, photoStatus: "failed" }); setStatus("写真取得に失敗した。写真URLを手で入れてな"); }
    }
    setName(""); setGroup(""); setMemo(""); setPhotoUrl("");
  }
  return (
    <ScrollView style={styles.page}>
      <View style={styles.inner}>
        <Text style={styles.kicker}>K-POP LOOKBOOK</Text>
        <Text style={styles.title}>推しの私服を、{"\n"}自分の身長で着る。</Text>
        <Pressable onPress={() => setShowHeight(!showHeight)} style={styles.heightBar}>
          <Text style={styles.heightText}>身長 {settings.heightCm}cm で表示中</Text>
          <Text style={styles.heightChange}>変更</Text>
        </Pressable>
        {showHeight && <HeightPicker value={settings.heightCm} onChange={(h) => saveSettings({ heightCm: h, setupDone: true })} />}
      </View>
      <Pressable onPress={() => router.push(`/coord/${top.id}`)}>
        <PhotoBlock source={top.photoAssetKey ? COORD_IMAGES[top.photoAssetKey] : undefined} uri={top.photoUrl} label={`${idolName(top.idolId)} — ${top.title}`} height={380} />
        <View style={styles.inner}>
          <Text style={styles.rank}>No.1 / {top.total}点</Text>
          <Text style={styles.topTitle}>{top.title}</Text>
          <Text style={styles.meta}>{idolName(top.idolId)} ・ {top.season} ・ {top.scene} ・ {top.sourceKind}</Text>
        </View>
      </Pressable>
      <View style={styles.inner}>
        <Text style={styles.section}>メンバーで絞る</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {[{ id: "all", name: "全員" }, ...idols].map((i: any) => (
            <Pressable key={i.id} onPress={() => setFilter(i.id)} style={[styles.chip, filter === i.id && styles.chipOn]}>
              {i.photoUrl ? <Image source={{ uri: i.photoUrl }} style={styles.thumb} /> : null}
              <Text style={[styles.chipText, filter === i.id && styles.chipTextOn]}>{i.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <Text style={styles.section}>ランキング</Text>
        {coords.map((c) => (
          <Pressable key={c.id} onPress={() => router.push(`/coord/${c.id}`)} style={styles.row}>
            <Text style={styles.rowRank}>{c.rankOrder}</Text>
            {c.photoAssetKey && COORD_IMAGES[c.photoAssetKey] ? <Image source={COORD_IMAGES[c.photoAssetKey]} style={styles.rowThumb} /> : null}
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{c.title}</Text>
              <Text style={styles.meta}>{idolName(c.idolId)} ・ {c.season} ・ {c.scene} ・ {c.sourceKind}</Text>
            </View>
            <Text style={styles.rowScore}>{c.total}</Text>
          </Pressable>
        ))}
        {coords.length === 0 && <Text style={styles.meta}>この推しのコーデはまだないで。登録は保存されてる。</Text>}
        <Text style={styles.section}>{editing ? "推しを編集" : "自分の推しを登録"}</Text>
        <TextInput style={styles.input} placeholder="名前（例：ミンギュ）" value={name} onChangeText={setName} />
        <TextInput style={styles.input} placeholder="グループ（例：SEVENTEEN）" value={group} onChangeText={setGroup} />
        <TextInput style={styles.input} placeholder="メモ（任意）" value={memo} onChangeText={setMemo} />
        <TextInput style={styles.input} placeholder="写真URL（任意。空なら自動で探す）" value={photoUrl} onChangeText={setPhotoUrl} autoCapitalize="none" />
        {!!status && <Text style={styles.meta}>{status}</Text>}
        <LimeButton label={editing ? "編集を保存" : "登録する"} onPress={register} />
        {idols.filter((i) => !i.isSample).map((i) => (
          <View key={i.id} style={styles.row}>
            {i.photoUrl ? <Image source={{ uri: i.photoUrl }} style={styles.thumb} /> : null}
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{i.name}（{i.groupName}）</Text>
              <Text style={styles.meta}>{i.memo || ""}{i.photoSourceLabel ? ` ・ 写真: ${i.photoSourceLabel}` : ""}</Text>
              {i.photoSourceUrl ? <Pressable onPress={() => Linking.openURL(i.photoSourceUrl!)}><Text style={styles.link}>写真の出典</Text></Pressable> : null}
            </View>
            <Pressable onPress={() => { setEditing(i); setName(i.name); setGroup(i.groupName); setMemo(i.memo ?? ""); setPhotoUrl(i.photoUrl ?? ""); }}><Text style={styles.link}>編集</Text></Pressable>
            <Pressable onPress={() => removeIdol(i.id)}><Text style={[styles.link, { marginLeft: 12 }]}>削除</Text></Pressable>
          </View>
        ))}
        <Text style={[styles.meta, { marginVertical: 32 }]}>身長と登録した推しは端末内に保存される。価格・在庫は変わることがある。写真と商品は出典・色チェックを通したものだけ掲載する。</Text>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#fff" }, center: { flex: 1, alignItems: "center", justifyContent: "center" },
  inner: { paddingHorizontal: 24, paddingTop: 24 },
  kicker: { fontSize: 12, letterSpacing: 3, fontWeight: "800", fontStyle: "italic" },
  title: { fontSize: 38, fontWeight: "800", color: INK, marginTop: 12, lineHeight: 46 },
  heightBar: { flexDirection: "row", justifyContent: "space-between", borderTopWidth: 2, borderBottomWidth: 1, borderColor: INK, paddingVertical: 12, marginTop: 20 },
  heightText: { fontSize: 15, fontWeight: "700" }, heightChange: { fontSize: 15, fontWeight: "800", backgroundColor: LIME, paddingHorizontal: 8 },
  rank: { fontSize: 14, fontWeight: "800", fontStyle: "italic" },
  topTitle: { fontSize: 26, fontWeight: "800", color: INK, marginTop: 6 },
  meta: { fontSize: 13, color: MUTED, marginTop: 6, lineHeight: 19 },
  section: { fontSize: 20, fontWeight: "800", color: INK, marginTop: 36, marginBottom: 12 },
  chip: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: INK, paddingHorizontal: 14, paddingVertical: 10, marginRight: 8 },
  chipOn: { backgroundColor: INK }, chipText: { fontSize: 14, fontWeight: "700", color: INK }, chipTextOn: { color: LIME },
  thumb: { width: 28, height: 28, marginRight: 8 },
  row: { flexDirection: "row", alignItems: "center", borderTopWidth: 1, borderColor: LINE, paddingVertical: 16 },
  rowRank: { fontSize: 22, fontWeight: "800", fontStyle: "italic", width: 44 },
  rowThumb: { width: 56, height: 72, marginRight: 14 },
  rowTitle: { fontSize: 16, fontWeight: "700", color: INK },
  rowScore: { fontSize: 22, fontWeight: "800", fontStyle: "italic" },
  input: { borderBottomWidth: 1, borderColor: INK, paddingVertical: 14, fontSize: 16, marginBottom: 8 },
  link: { fontSize: 14, fontWeight: "700", textDecorationLine: "underline", color: INK },
});
