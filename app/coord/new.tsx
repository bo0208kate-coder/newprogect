import React, { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { decode as decodeJpeg } from "jpeg-js";
import { CATALOG_ITEMS } from "../../src/data/seed";
import { base64ToBytes, recognizePhoto, type PhotoRecognition } from "../../src/lib/photo-recognize";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useApp } from "../../src/lib/store";
import { ITEM_CATEGORIES, SEASONS, type Coord, type Item, type TargetGender } from "../../src/lib/types";
import { Chip, INK, LIME, MUTED, TargetGenderPicker, shared } from "../../src/components/ui";

type ItemDraft = { id: string; name: string; price: string; url: string; category: string; store: string; color: string; targetGender: TargetGender };
const blankItem = (targetGender: TargetGender = "unisex"): ItemDraft => ({ id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: "", price: "", url: "", category: "トップス", store: "", color: "", targetGender });
const draftFromCatalog = (item: Item, targetGender: TargetGender): ItemDraft => ({
  id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: item.name, price: String(item.priceYen || ""),
  url: item.productUrl, category: item.category, store: item.store, color: item.color, targetGender,
});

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
      ? existing.items.map((i) => ({ id: i.id, name: i.name, price: String(i.priceYen || ""), url: i.productUrl, category: i.category, store: i.store, color: i.color ?? "", targetGender: i.targetGender ?? existing.targetGender ?? "unisex" }))
      : [blankItem()],
  );
  const [error, setError] = useState("");
  const [recognition, setRecognition] = useState<PhotoRecognition | null>(null);
  const [recognizing, setRecognizing] = useState(false);
  const [recogNotice, setRecogNotice] = useState("");

  // 写真の色解析（アプリ内処理・AI不使用）。顔認識や人物特定はしない。
  const analyzeJpegBase64 = (base64: string) => {
    const decoded = decodeJpeg(base64ToBytes(base64), { useTArray: true });
    setRecognition(recognizePhoto(decoded.data, decoded.width, decoded.height, CATALOG_ITEMS));
  };

  const pickPhoto = async () => {
    setRecogNotice("");
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) { setRecogNotice("写真へのアクセスが許可されていません。設定から許可するか、写真URLを入力してください。"); return; }
      const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.85 });
      if (picked.canceled || !picked.assets[0]) return;
      setRecognizing(true);
      const uri = picked.assets[0].uri;
      // 保存用に縮小（容量対策）してdata URIで端末保存、解析用に小さい版も作る
      const saved = await ImageManipulator.manipulate(uri).resize({ width: 720 }).renderAsync();
      const savedFile = await saved.saveAsync({ format: SaveFormat.JPEG, compress: 0.72, base64: true });
      if (savedFile.base64) setPhotoUrl(`data:image/jpeg;base64,${savedFile.base64}`);
      const small = await ImageManipulator.manipulate(uri).resize({ width: 64 }).renderAsync();
      const smallFile = await small.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
      if (smallFile.base64) analyzeJpegBase64(smallFile.base64);
    } catch {
      setRecogNotice("写真を読み込めませんでした。別の写真で試してください。");
    } finally {
      setRecognizing(false);
    }
  };

  const analyzePhotoUrl = async () => {
    const url = photoUrl.trim();
    if (!url) { setRecogNotice("先に写真URLを入力してください。"); return; }
    setRecognizing(true); setRecogNotice("");
    try {
      if (url.startsWith("data:")) { analyzeJpegBase64(url); return; }
      const res = await fetch(url);
      if (!res.ok) throw new Error("fetch failed");
      const buf = new Uint8Array(await res.arrayBuffer());
      const decoded = decodeJpeg(buf, { useTArray: true });
      // 解析用に間引いてから色抽出
      setRecognition(recognizePhoto(decoded.data, decoded.width, decoded.height, CATALOG_ITEMS));
    } catch {
      setRecogNotice("このURLの写真は解析できませんでした（JPEG以外、または取得制限の可能性があります）。写真を選ぶ方法なら確実です。");
    } finally {
      setRecognizing(false);
    }
  };

  const applyRecognition = () => {
    if (!recognition) return;
    const best = recognition.zones.map((z) => z.suggestions[0]).filter(Boolean) as Item[];
    if (best.length > 0) {
      setItems((list) => {
        const kept = list.filter((i) => i.name.trim());
        const added = best.filter((b) => !kept.some((k) => k.name === b.name && k.category === b.category));
        return [...kept, ...added.map((b) => draftFromCatalog(b, targetGender))];
      });
    }
    if (!title.trim() && recognition.titleSuggestion) setTitle(recognition.titleSuggestion);
    setSeason(recognition.seasonSuggestion);
    if (sceneOptions.includes(recognition.sceneSuggestion)) setScene(recognition.sceneSuggestion);
    setRecogNotice("自動認識の候補を入力しました。内容は自由に変更できます。");
  };
  const [confirmDelete, setConfirmDelete] = useState(false);

  const patchItem = (idx: number, patch: Partial<ItemDraft>) =>
    setItems((list) => list.map((x, i) => (i === idx ? { ...x, ...patch } : x)));

  const save = async () => {
    if (!title.trim()) { setError("タイトルを入力してください。"); return; }
    if (!idolId) { setError("アイドルを選んでください。先に「アイドル」タブで登録もできます。"); return; }
    const builtItems: Item[] = items.filter((i) => i.name.trim()).map((i) => ({
      id: i.id, name: i.name.trim(), store: i.store.trim(), category: i.category, color: i.color.trim(),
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

        <Text style={shared.section}>写真から自動認識</Text>
        <Text style={shared.meta}>写真を選ぶと、色を解析してトップス・ボトムス・シューズの色と、色が近い実カタログ商品を自動で提案します。解析はアプリ内で行い、顔認識や人物の特定はしません。アイドル名の自動特定はできないので、下で選んでください。</Text>
        <Pressable onPress={pickPhoto} style={styles.pickBtn} accessibilityRole="button" accessibilityLabel="写真を選んで自動認識する">
          <Text style={styles.pickText}>{recognizing ? "解析中…" : "写真を選んで自動認識する"}</Text>
        </Pressable>
        {!!photoUrl.trim() && (
          <Image source={{ uri: photoUrl.trim() }} style={styles.preview} resizeMode="cover" accessibilityLabel="選択したコーデ写真" />
        )}
        {!!recogNotice && <Text style={styles.error}>{recogNotice}</Text>}
        {recognition && (
          <View style={styles.recogBox}>
            <Text style={styles.recogTitle}>自動認識（色解析）の結果</Text>
            <View style={styles.swatches}>
              {recognition.swatches.map((s) => (
                <View key={s.hex} style={styles.swatchWrap}>
                  <View style={[styles.swatch, { backgroundColor: s.hex }]} />
                  <Text style={styles.swatchLabel}>{s.label}</Text>
                </View>
              ))}
            </View>
            {recognition.zones.map((z) => (
              <View key={z.category} style={{ marginTop: 10 }}>
                <Text style={styles.recogLine}>{z.category}は「{z.swatch.label}」寄りと推定。色が近い商品：</Text>
                {z.suggestions.map((s) => (
                  <Pressable key={s.id} onPress={() => setItems((list) => [...list.filter((i) => i.name.trim()), draftFromCatalog(s, targetGender)])}>
                    <Text style={shared.link}>＋ {s.name}（{s.color}・{s.store}・¥{s.priceYen.toLocaleString()}）</Text>
                  </Pressable>
                ))}
              </View>
            ))}
            <Text style={styles.recogLine}>季節の候補：{recognition.seasonSuggestion}／シーンの候補：{recognition.sceneSuggestion}{recognition.titleSuggestion ? `／タイトル候補：${recognition.titleSuggestion}` : ""}</Text>
            <Pressable onPress={applyRecognition} style={styles.applyBtn} accessibilityRole="button" accessibilityLabel="自動認識の候補をまとめて入力する">
              <Text style={styles.applyText}>候補をまとめて入力する</Text>
            </Pressable>
            <Text style={shared.meta}>あくまで色からの推定です。実際の服の種類や色と違う場合は、下で直してください。</Text>
          </View>
        )}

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
        <Text style={shared.meta}>自分で用意した写真のURLだけ入れてください。上の「写真を選ぶ」で入れた写真は端末内に保存されます。</Text>
        <Pressable onPress={analyzePhotoUrl}><Text style={shared.link}>このURLの写真を解析する</Text></Pressable>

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
  pickBtn: { backgroundColor: LIME, paddingVertical: 14, alignItems: "center", marginTop: 14 },
  pickText: { color: INK, fontSize: 15, fontWeight: "800" },
  preview: { width: "100%", height: 280, marginTop: 14, backgroundColor: "#eeeeee" },
  recogBox: { borderWidth: 1, borderColor: INK, padding: 14, marginTop: 16 },
  recogTitle: { fontSize: 15, fontWeight: "800", color: INK },
  swatches: { flexDirection: "row", flexWrap: "wrap", marginTop: 10 },
  swatchWrap: { alignItems: "center", marginRight: 12 },
  swatch: { width: 34, height: 34, borderWidth: 1, borderColor: "#cccccc" },
  swatchLabel: { fontSize: 11, color: MUTED, marginTop: 4 },
  recogLine: { fontSize: 13, color: INK, marginTop: 10, lineHeight: 19 },
  applyBtn: { backgroundColor: INK, paddingVertical: 13, alignItems: "center", marginTop: 14 },
  applyText: { color: LIME, fontSize: 15, fontWeight: "800" },
});
