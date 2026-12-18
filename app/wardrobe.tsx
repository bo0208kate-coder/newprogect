import React, { useMemo, useState } from "react";
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { decode as decodeJpeg } from "jpeg-js";
import { useRouter } from "expo-router";
import { useApp } from "../src/lib/store";
import { base64ToBytes, type Swatch } from "../src/lib/photo-recognize";
import { recognizeGarment } from "../src/lib/wardrobe";
import { seasonForDate } from "../src/lib/coords";
import { ITEM_CATEGORIES, WARDROBE_SEASONS, type Coord, type Item, type WardrobeItem } from "../src/lib/types";
import { Chip, EmptyNote, INK, LIME, LINE, MUTED, shared } from "../src/components/ui";

export default function Wardrobe() {
  const { settings, idols, wardrobe, addWardrobe, updateWardrobe, removeWardrobe, addCoord, scenes } = useApp();
  const router = useRouter();
  const [filter, setFilter] = useState("すべて");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("トップス");
  const [color, setColor] = useState("");
  const [colorHex, setColorHex] = useState<string | undefined>(undefined);
  const [season, setSeason] = useState<WardrobeItem["season"]>("通年");
  const [photoUrl, setPhotoUrl] = useState("");
  const [memo, setMemo] = useState("");
  const [swatches, setSwatches] = useState<Swatch[]>([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [coordSeason, setCoordSeason] = useState<Coord["season"]>(seasonForDate(new Date()));
  const [coordScene, setCoordScene] = useState(scenes.includes("友達と遊び") ? "友達と遊び" : scenes[0]);

  const rows = useMemo(
    () => wardrobe.filter((w) => filter === "すべて" || w.category === filter),
    [wardrobe, filter],
  );

  const resetForm = () => {
    setEditingId(null); setName(""); setCategory("トップス"); setColor("");
    setColorHex(undefined); setSeason("通年"); setPhotoUrl(""); setMemo(""); setSwatches([]);
  };

  // 写真を選ぶ／撮る → 縮小して端末保存用にし、色を自動認識する
  const handleAsset = async (uri: string) => {
    setBusy(true); setNotice("");
    try {
      const saved = await ImageManipulator.manipulate(uri).resize({ width: 720 }).renderAsync();
      const savedFile = await saved.saveAsync({ format: SaveFormat.JPEG, compress: 0.72, base64: true });
      if (savedFile.base64) setPhotoUrl(`data:image/jpeg;base64,${savedFile.base64}`);
      const small = await ImageManipulator.manipulate(uri).resize({ width: 64 }).renderAsync();
      const smallFile = await small.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
      if (smallFile.base64) {
        const decoded = decodeJpeg(base64ToBytes(smallFile.base64), { useTArray: true });
        const found = recognizeGarment(decoded.data, decoded.width, decoded.height);
        setSwatches(found);
        const top = found[0];
        if (top) {
          setColor(top.label); setColorHex(top.hex);
          setName((prev) => (prev.trim() ? prev : `${top.label}の${category}`));
          setNotice(`色を「${top.label}」と認識しました。違う場合は下の候補か入力で直してください。`);
        }
      }
    } catch {
      setNotice("写真を読み込めませんでした。別の写真で試してください。");
    } finally {
      setBusy(false);
    }
  };

  const pickFromLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { setNotice("写真へのアクセスが許可されていません。設定から許可してください。"); return; }
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.85 });
    if (!picked.canceled && picked.assets[0]) await handleAsset(picked.assets[0].uri);
  };

  const takePhoto = async () => {
    if (Platform.OS === "web") { setNotice("ブラウザではカメラ撮影は使えません。「写真を選ぶ」から登録してください。"); return; }
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) { setNotice("カメラへのアクセスが許可されていません。設定から許可してください。"); return; }
    const shot = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.85 });
    if (!shot.canceled && shot.assets[0]) await handleAsset(shot.assets[0].uri);
  };

  const save = async () => {
    if (!name.trim()) { setNotice("名前を入力してください。"); return; }
    const item: WardrobeItem = {
      id: editingId ?? `wardrobe-${Date.now()}`,
      name: name.trim(), category, color: color.trim(), colorHex,
      season, photoUrl: photoUrl || undefined, memo: memo.trim() || undefined,
      createdAt: editingId ? wardrobe.find((w) => w.id === editingId)?.createdAt ?? Date.now() : Date.now(),
    };
    if (editingId) await updateWardrobe(item); else await addWardrobe(item);
    resetForm();
    setNotice(editingId ? "手持ち服を更新しました。" : "手持ち服を登録しました。");
  };

  const startEdit = (w: WardrobeItem) => {
    setEditingId(w.id); setName(w.name); setCategory(w.category); setColor(w.color);
    setColorHex(w.colorHex); setSeason(w.season); setPhotoUrl(w.photoUrl ?? "");
    setMemo(w.memo ?? ""); setSwatches([]); setNotice("編集中です。内容を変えて保存してください。");
  };

  // 手持ち服だけでコーデを作る
  const createCoordFromSelected = async () => {
    const picked = wardrobe.filter((w) => selected.includes(w.id));
    if (picked.length === 0) { setNotice("コーデに入れる手持ち服を選んでください。"); return; }
    const items: Item[] = picked.map((w) => ({
      id: `wardrobe-item-${w.id}`, name: w.name, store: "手持ち", category: w.category,
      color: w.color, priceYen: 0, priceCheckedOn: "", productUrl: "",
      imageUrl: w.photoUrl, baseSize173: "普段のサイズ", targetGender: "unisex",
    }));
    const title = picked.slice(0, 2).map((w) => w.name).join("×") + (picked.length > 2 ? " ほか" : "");
    const coord: Coord = {
      id: `user-coord-${Date.now()}`, idolId: idols[0]?.id ?? "", title,
      rankOrder: 900, season: coordSeason, scene: coordScene, sourceKind: "手持ち服で作成",
      photoUrl: picked[0]?.photoUrl, note: "自分の手持ち服だけで作ったコーデです。",
      scoreFit: 0, scoreCospa: 0, scoreMawashi: 0, total: 0,
      items, isUser: true, createdAt: Date.now(),
      targetGender: settings.gender === "female" ? "female" : settings.gender === "male" ? "male" : "unisex",
    };
    await addCoord(coord);
    setSelected([]);
    router.push(`/coord/${coord.id}`);
  };

  return (
    <ScrollView style={shared.page}>
      <View style={shared.inner}>
        <Pressable onPress={() => router.back()}><Text style={shared.link}>← 戻る</Text></Pressable>
        <Text style={[shared.kicker, { marginTop: 20 }]}>MY WARDROBE</Text>
        <Text style={shared.title}>手持ち服</Text>
        <Text style={shared.meta}>
          自分の服を撮って登録できます。写真から色を自動認識します（アプリ内の色解析のみで、顔認識はしません）。
          登録した服はコーデ詳細で「手持ちで代用可」の判定に使われ、代用にすると「あと買う分」から外れます。端末内に保存されます。
        </Text>

        <Text style={shared.section}>{editingId ? "手持ち服を編集" : "服を登録する"}</Text>
        <View style={styles.btnRow}>
          <Pressable onPress={takePhoto} style={styles.limeBtn} accessibilityRole="button" accessibilityLabel="カメラで撮って登録する">
            <Text style={styles.limeText}>{busy ? "解析中…" : "カメラで撮る"}</Text>
          </Pressable>
          <Pressable onPress={pickFromLibrary} style={styles.inkBtn} accessibilityRole="button" accessibilityLabel="写真を選んで登録する">
            <Text style={styles.inkText}>写真を選ぶ</Text>
          </Pressable>
        </View>
        {!!photoUrl && <Image source={{ uri: photoUrl }} style={styles.preview} resizeMode="cover" accessibilityLabel="登録する服の写真" />}
        {swatches.length > 0 && (
          <View style={{ marginTop: 12 }}>
            <Text style={shared.meta}>自動認識した色の候補（タップで選択）</Text>
            <View style={styles.swatches}>
              {swatches.map((s) => (
                <Pressable key={s.hex} onPress={() => { setColor(s.label); setColorHex(s.hex); }} accessibilityRole="button" accessibilityLabel={`色を${s.label}にする`}>
                  <View style={styles.swatchWrap}>
                    <View style={[styles.swatch, { backgroundColor: s.hex }, colorHex === s.hex && styles.swatchOn]} />
                    <Text style={styles.swatchLabel}>{s.label}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        )}
        <Text style={styles.label}>名前</Text>
        <TextInput style={shared.input} placeholder="例：黒のスウェット" value={name} onChangeText={setName} />
        <Text style={styles.label}>種別</Text>
        <View style={styles.chips}>
          {ITEM_CATEGORIES.map((c) => <Chip key={c} label={c} on={category === c} onPress={() => setCategory(c)} />)}
        </View>
        <Text style={styles.label}>色</Text>
        <TextInput style={shared.input} placeholder="例：黒、グレー、ネイビー" value={color} onChangeText={(v) => { setColor(v); setColorHex(undefined); }} />
        <Text style={styles.label}>季節</Text>
        <View style={styles.chips}>
          {WARDROBE_SEASONS.map((s) => <Chip key={s} label={s} on={season === s} onPress={() => setSeason(s)} />)}
        </View>
        <Text style={styles.label}>メモ（任意）</Text>
        <TextInput style={shared.input} placeholder="例：GUで買った、サイズL" value={memo} onChangeText={setMemo} />
        {!!notice && <Text style={styles.notice}>{notice}</Text>}
        <Pressable onPress={save} style={styles.saveBtn} accessibilityRole="button" accessibilityLabel="手持ち服を保存する">
          <Text style={styles.saveText}>{editingId ? "変更を保存する" : "手持ち服を登録する"}</Text>
        </Pressable>
        {!!editingId && (
          <Pressable onPress={resetForm}><Text style={[shared.link, { marginTop: 14 }]}>編集をやめる</Text></Pressable>
        )}

        <Text style={shared.section}>登録した服（{wardrobe.length}件）</Text>
        <View style={styles.chips}>
          {["すべて", ...ITEM_CATEGORIES].map((c) => (
            <Chip key={c} label={`${c}（${c === "すべて" ? wardrobe.length : wardrobe.filter((w) => w.category === c).length}）`}
              on={filter === c} onPress={() => setFilter(c)} />
          ))}
        </View>
        {rows.map((w) => (
          <View key={w.id} style={styles.row}>
            {w.photoUrl
              ? <Image source={{ uri: w.photoUrl }} style={styles.thumb} resizeMode="cover" accessibilityLabel={`${w.name}の写真`} />
              : <View style={[styles.thumb, { backgroundColor: w.colorHex ?? INK }]} />}
            <View style={{ flex: 1 }}>
              <Text style={styles.rowName}>{w.name}</Text>
              <Text style={shared.meta}>{[w.category, w.color, w.season].filter(Boolean).join(" ・ ")}</Text>
              {!!w.memo && <Text style={shared.meta}>{w.memo}</Text>}
              <View style={styles.chips}>
                <Chip label={selected.includes(w.id) ? "コーデ選択中" : "コーデに入れる"}
                  on={selected.includes(w.id)}
                  onPress={() => setSelected(selected.includes(w.id) ? selected.filter((x) => x !== w.id) : [...selected, w.id])} />
                <Pressable onPress={() => startEdit(w)} style={styles.smallLink}><Text style={shared.link}>編集</Text></Pressable>
                {confirmDeleteId === w.id ? (
                  <>
                    <Pressable onPress={async () => { await removeWardrobe(w.id); setConfirmDeleteId(null); setSelected(selected.filter((x) => x !== w.id)); }} style={styles.smallLink}>
                      <Text style={[shared.link, { color: "#b00020" }]}>本当に削除</Text>
                    </Pressable>
                    <Pressable onPress={() => setConfirmDeleteId(null)} style={styles.smallLink}><Text style={shared.link}>やめる</Text></Pressable>
                  </>
                ) : (
                  <Pressable onPress={() => setConfirmDeleteId(w.id)} style={styles.smallLink}><Text style={shared.link}>削除</Text></Pressable>
                )}
              </View>
            </View>
          </View>
        ))}
        {rows.length === 0 && (
          <EmptyNote text={wardrobe.length === 0
            ? "まだ手持ち服が登録されていません。上の「カメラで撮る」か「写真を選ぶ」から、自分の服を登録してみてください。"
            : "この種別の手持ち服はまだありません。"} />
        )}

        {wardrobe.length > 0 && (
          <>
            <Text style={shared.section}>手持ち服でコーデを作る</Text>
            <Text style={shared.meta}>上の「コーデに入れる」で服を選んでから作成すると、自分の服だけのコーデとしてコーデ帳に混ざります（選択中 {selected.length}件）。</Text>
            <Text style={styles.label}>季節</Text>
            <View style={styles.chips}>
              {(["冬", "春秋", "夏"] as Coord["season"][]).map((s) => <Chip key={s} label={s} on={coordSeason === s} onPress={() => setCoordSeason(s)} />)}
            </View>
            <Text style={styles.label}>シーン</Text>
            <View style={styles.chips}>
              {scenes.map((s) => <Chip key={s} label={s} on={coordScene === s} onPress={() => setCoordScene(s)} />)}
            </View>
            <Pressable onPress={createCoordFromSelected} style={styles.saveBtn} accessibilityRole="button" accessibilityLabel="選んだ手持ち服でコーデを作成する">
              <Text style={styles.saveText}>選んだ服でコーデを作成する</Text>
            </Pressable>
          </>
        )}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: "800", color: MUTED, marginTop: 20, marginBottom: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", marginTop: 4 },
  btnRow: { flexDirection: "row", flexWrap: "wrap" },
  limeBtn: { backgroundColor: LIME, paddingHorizontal: 18, paddingVertical: 14, marginRight: 8, marginBottom: 8 },
  limeText: { color: INK, fontSize: 15, fontWeight: "800" },
  inkBtn: { backgroundColor: INK, paddingHorizontal: 18, paddingVertical: 14, marginBottom: 8 },
  inkText: { color: LIME, fontSize: 15, fontWeight: "800" },
  preview: { width: "100%", height: 280, marginTop: 14, backgroundColor: "#eeeeee" },
  swatches: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 },
  swatchWrap: { alignItems: "center", marginRight: 12 },
  swatch: { width: 34, height: 34, borderWidth: 1, borderColor: "#cccccc" },
  swatchOn: { borderWidth: 3, borderColor: INK },
  swatchLabel: { fontSize: 11, color: MUTED, marginTop: 4 },
  notice: { fontSize: 13, color: INK, marginTop: 14, lineHeight: 19 },
  saveBtn: { backgroundColor: INK, paddingVertical: 16, alignItems: "center", marginTop: 24 },
  saveText: { color: LIME, fontSize: 16, fontWeight: "800" },
  row: { flexDirection: "row", borderTopWidth: 1, borderColor: LINE, paddingVertical: 16 },
  thumb: { width: 80, height: 100, marginRight: 16 },
  rowName: { fontSize: 16, fontWeight: "700", color: INK },
  smallLink: { justifyContent: "center", paddingVertical: 9, marginRight: 16 },
});
