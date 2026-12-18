import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useApp } from "../../src/lib/store";
import { ITEM_CATEGORIES, SEASONS, type Coord, type Item, type TargetGender } from "../../src/lib/types";
import { Chip, INK, LIME, MUTED, TargetGenderPicker, shared } from "../../src/components/ui";

type ItemDraft = { id: string; name: string; price: string; url: string; category: string; store: string; targetGender: TargetGender };
const blankItem = (targetGender: TargetGender = "unisex"): ItemDraft => ({ id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: "", price: "", url: "", category: "トップス", store: "", targetGender });

export default function CoordForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { settings, idols, userCoords, addCoord, updateCoord, removeCoord, scenes: sceneOptions, addScene } = useApp();
  const router = useRouter();
  const existing = id ? userCoords.find((c) => c.id === id) : undefined;
  const [idolId, setIdolId] = useState(existing?.idolId ?? idols[0]?.id ?? "");
  const [title, setTitle] = useState(existing?.title ?? "");
  const [season, setSeason] = useState<Coord["season"]>(existing?.season ?? "春秋");
  const [targetGender, setTargetGender] = useState<TargetGender>(existing?.targetGender ?? (settings.gender === "female" ? "female" : settings.gender === "male" ? "male" : "unisex"));
  const [scene, setScene] = useState(existing?.scene ?? sceneOptions[0]);
  const [newScene, setNewScene] = useState("");
  const [sceneNotice, setSceneNotice] = useState("");
  const sceneChoices = sceneOptions.includes(scene) ? sceneOptions : [scene, ...sceneOptions];
  const [note, setNote] = useState(existing?.note ?? "");
  const [photoUrl, setPhotoUrl] = useState(existing?.photoUrl ?? "");
  const [items, setItems] = useState<ItemDraft[]>(
    existing && existing.items.length > 0
      ? existing.items.map((i) => ({ id: i.id, name: i.name, price: String(i.priceYen || ""), url: i.productUrl, category: i.category, store: i.store, targetGender: i.targetGender ?? existing.targetGender ?? "unisex" }))
      : [blankItem()],
  );
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const patchItem = (idx: number, patch: Partial<ItemDraft>) =>
    setItems((list) => list.map((x, i) => (i === idx ? { ...x, ...patch } : x)));

  const save = async () => {
    if (!title.trim()) { setError("タイトルを入力してください。"); return; }
    if (!idolId) { setError("アイドルを選んでください。先に「アイドル」タブで登録もできます。"); return; }
    const builtItems: Item[] = items.filter((i) => i.name.trim()).map((i) => ({
      id: i.id, name: i.name.trim(), store: i.store.trim(), category: i.category, color: "",
      priceYen: Math.max(0, parseInt(i.price.replace(/[^0-9]/g, ""), 10) || 0),
      priceCheckedOn: "", productUrl: i.url.trim(), baseSize173: "普段のサイズ", targetGender: i.targetGender,
    }));
    const coord: Coord = {
      id: existing?.id ?? `user-coord-${Date.now()}`,
      idolId, title: title.trim(), rankOrder: existing?.rankOrder ?? 900 + userCoords.length,
      season, scene, sourceKind: "自分で登録",
      photoUrl: photoUrl.trim() || undefined, note: note.trim() || undefined,
      scoreFit: 0, scoreCospa: 0, scoreMawashi: 0, total: 0,
      items: builtItems, isUser: true, createdAt: existing?.createdAt ?? Date.now(), targetGender,
    };
    if (existing) await updateCoord(coord); else await addCoord(coord);
    router.replace(`/coord/${coord.id}`);
  };

  return (
    <ScrollView style={shared.page}>
      <View style={shared.inner}>
        <Pressable onPress={() => router.back()}><Text style={shared.link}>← 戻る</Text></Pressable>
        <Text style={[shared.kicker, { marginTop: 20 }]}>MY COORD</Text>
        <Text style={shared.title}>{existing ? "コーデを編集" : "コーデを追加"}</Text>
        <Text style={shared.meta}>自分のコーデを登録すると、一覧・検索・保存・比較・手持ちチェックにそのまま混ざります。端末内に保存されます。</Text>

        <Text style={styles.label}>アイドル</Text>
        <View style={styles.chips}>
          {idols.map((i) => <Chip key={i.id} label={i.name} on={idolId === i.id} onPress={() => setIdolId(i.id)} />)}
        </View>
        <Text style={styles.label}>性別向け</Text>
        <TargetGenderPicker value={targetGender} onChange={setTargetGender} />
        <Text style={styles.label}>タイトル</Text>
        <TextInput style={shared.input} placeholder="例：黒ニット×ワイドデニム" value={title} onChangeText={setTitle} />
        <Text style={styles.label}>季節</Text>
        <View style={styles.chips}>
          {SEASONS.map((s) => <Chip key={s} label={s} on={season === s} onPress={() => setSeason(s)} />)}
        </View>
        <Text style={styles.label}>シーン</Text>
        <View style={styles.chips}>
          {sceneChoices.map((s) => <Chip key={s} label={s} on={scene === s} onPress={() => setScene(s)} />)}
        </View>
        <TextInput style={shared.input} placeholder="新しいシーンを追加（例：聖地巡礼）" value={newScene} onChangeText={setNewScene} maxLength={20} />
        {!!sceneNotice && <Text style={styles.error}>{sceneNotice}</Text>}
        <Pressable onPress={async () => {
          const err = await addScene(newScene);
          if (err) { setSceneNotice(err); return; }
          setScene(newScene.trim()); setNewScene(""); setSceneNotice("");
        }}><Text style={shared.link}>＋ シーンを追加して選ぶ</Text></Pressable>
        <Text style={styles.label}>説明（任意）</Text>
        <TextInput style={shared.input} placeholder="コーデのポイントなど" value={note} onChangeText={setNote} multiline />
        <Text style={styles.label}>写真URL（任意）</Text>
        <TextInput style={shared.input} placeholder="https://…" value={photoUrl} onChangeText={setPhotoUrl} autoCapitalize="none" />
        <Text style={shared.meta}>自分で用意した写真のURLだけ入れてください。</Text>

        <Text style={shared.section}>アイテム</Text>
        {items.map((item, idx) => (
          <View key={item.id} style={styles.itemBox}>
            <TextInput style={shared.input} placeholder="アイテム名" value={item.name} onChangeText={(v) => patchItem(idx, { name: v })} />
            <View style={styles.chips}>
              {ITEM_CATEGORIES.map((c) => <Chip key={c} label={c} on={item.category === c} onPress={() => patchItem(idx, { category: c })} />)}
            </View>
            <TargetGenderPicker value={item.targetGender} onChange={(g) => patchItem(idx, { targetGender: g })} />
            <TextInput style={shared.input} placeholder="価格（円・任意）" value={item.price} onChangeText={(v) => patchItem(idx, { price: v })} keyboardType="numeric" />
            <TextInput style={shared.input} placeholder="店名（任意）" value={item.store} onChangeText={(v) => patchItem(idx, { store: v })} />
            <TextInput style={shared.input} placeholder="商品リンク（任意）" value={item.url} onChangeText={(v) => patchItem(idx, { url: v })} autoCapitalize="none" />
            {items.length > 1 && (
              <Pressable onPress={() => setItems(items.filter((_, i) => i !== idx))}><Text style={shared.link}>このアイテムを削除</Text></Pressable>
            )}
          </View>
        ))}
        <Pressable onPress={() => setItems([...items, blankItem(targetGender)])}><Text style={shared.link}>＋ アイテムを追加</Text></Pressable>

        {!!error && <Text style={styles.error}>{error}</Text>}
        <Pressable onPress={save} style={styles.saveBtn}><Text style={styles.saveText}>{existing ? "変更を保存する" : "コーデを登録する"}</Text></Pressable>

        {existing && (
          confirmDelete ? (
            <View style={{ marginTop: 24 }}>
              <Text style={styles.error}>このコーデを削除しますか。保存・比較・着用記録からも消えます。</Text>
              <Pressable onPress={async () => { await removeCoord(existing.id); router.replace("/(tabs)"); }} style={styles.deleteBtn}>
                <Text style={styles.deleteText}>削除する</Text>
              </Pressable>
              <Pressable onPress={() => setConfirmDelete(false)}><Text style={[shared.link, { marginTop: 12 }]}>やめる</Text></Pressable>
            </View>
          ) : (
            <Pressable onPress={() => setConfirmDelete(true)}><Text style={[shared.link, { marginTop: 28 }]}>このコーデを削除</Text></Pressable>
          )
        )}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: "800", color: MUTED, marginTop: 20, marginBottom: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap" },
  itemBox: { borderTopWidth: 1, borderColor: "#dddddd", paddingVertical: 12, marginBottom: 8 },
  error: { fontSize: 13, color: "#b00020", marginTop: 14 },
  saveBtn: { backgroundColor: INK, paddingVertical: 16, alignItems: "center", marginTop: 28 },
  saveText: { color: LIME, fontSize: 16, fontWeight: "800" },
  deleteBtn: { backgroundColor: "#b00020", paddingVertical: 14, alignItems: "center", marginTop: 12 },
  deleteText: { color: "#fff", fontSize: 15, fontWeight: "800" },
});
