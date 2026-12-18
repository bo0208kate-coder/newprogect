import React, { useMemo, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { useApp } from "../src/lib/store";
import { ITEM_CATEGORIES, SEASONS } from "../src/lib/types";
import { Chip, EmptyNote, INK, LIME, LINE, MUTED, shared } from "../src/components/ui";

export default function Bookmarks() {
  const { bookmarks, idols, addBookmark, removeBookmark, scenes: sceneOptions } = useApp();
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [memo, setMemo] = useState("");
  const [member, setMember] = useState("");
  const [season, setSeason] = useState("");
  const [kind, setKind] = useState("");
  const [scene, setScene] = useState("");
  const [query, setQuery] = useState("");
  const [fMember, setFMember] = useState("all");
  const [fSeason, setFSeason] = useState("all");
  const [fKind, setFKind] = useState("all");
  const [fScene, setFScene] = useState("all");
  const [notice, setNotice] = useState("");

  const members = useMemo(() => [...new Set([...idols.map((i) => i.name), ...bookmarks.map((b) => b.member).filter(Boolean)])], [idols, bookmarks]);
  const rows = useMemo(() => bookmarks.filter((b) => {
    if (fMember !== "all" && b.member !== fMember) return false;
    if (fSeason !== "all" && b.season !== fSeason) return false;
    if (fKind !== "all" && b.kind !== fKind) return false;
    if (fScene !== "all" && (b.scene ?? "") !== fScene) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [b.title, b.memo, b.member, b.season, b.kind, b.scene ?? "", b.url].join(" ").toLowerCase().includes(q);
  }), [bookmarks, fMember, fSeason, fKind, fScene, query]);

  const add = async () => {
    const u = url.trim();
    if (!/^https?:\/\//i.test(u)) { setNotice("httpから始まる投稿URLを入力してください。"); return; }
    if (bookmarks.some((b) => b.url === u)) { setNotice("そのURLはすでに保存されています（重複）。"); return; }
    await addBookmark({
      id: `bm-${Date.now()}`, url: u, title: title.trim() || u, memo: memo.trim(),
      member, season, kind, scene, createdAt: Date.now(),
    });
    setUrl(""); setTitle(""); setMemo(""); setNotice("保存しました。");
  };

  return (
    <ScrollView style={shared.page}>
      <View style={shared.inner}>
        <Pressable onPress={() => router.back()}><Text style={shared.link}>← 戻る</Text></Pressable>
        <Text style={[shared.kicker, { marginTop: 20 }]}>BOOKMARKS</Text>
        <Text style={shared.title}>ブックマーク</Text>
        <Text style={shared.meta}>XやInstagramなどの投稿URLを保存して、メンバー・季節・種別・シーンで整理できます。端末内に保存されます。</Text>

        <Text style={shared.section}>投稿を保存</Text>
        <TextInput style={shared.input} placeholder="投稿URL（https://…）" value={url} onChangeText={setUrl} autoCapitalize="none" />
        <TextInput style={shared.input} placeholder="タイトル（任意）" value={title} onChangeText={setTitle} />
        <TextInput style={shared.input} placeholder="メモ（任意）" value={memo} onChangeText={setMemo} />
        <Text style={styles.label}>メンバー</Text>
        <View style={styles.chips}>
          <Chip label="指定なし" on={member === ""} onPress={() => setMember("")} />
          {members.map((m) => <Chip key={m} label={m} on={member === m} onPress={() => setMember(m)} />)}
        </View>
        <Text style={styles.label}>季節</Text>
        <View style={styles.chips}>
          <Chip label="指定なし" on={season === ""} onPress={() => setSeason("")} />
          {SEASONS.map((s) => <Chip key={s} label={s} on={season === s} onPress={() => setSeason(s)} />)}
        </View>
        <Text style={styles.label}>種別</Text>
        <View style={styles.chips}>
          <Chip label="指定なし" on={kind === ""} onPress={() => setKind("")} />
          {ITEM_CATEGORIES.map((c) => <Chip key={c} label={c} on={kind === c} onPress={() => setKind(c)} />)}
        </View>
        <Text style={styles.label}>シーン</Text>
        <View style={styles.chips}>
          <Chip label="指定なし" on={scene === ""} onPress={() => setScene("")} />
          {sceneOptions.map((s) => <Chip key={s} label={s} on={scene === s} onPress={() => setScene(s)} />)}
        </View>
        {!!notice && <Text style={styles.notice}>{notice}</Text>}
        <Pressable onPress={add} style={styles.addBtn}><Text style={styles.addText}>ブックマークに保存</Text></Pressable>

        <Text style={shared.section}>保存済み（{rows.length}件）</Text>
        <TextInput style={shared.input} placeholder="タイトル・メモ・メンバーで検索" value={query} onChangeText={setQuery} />
        <View style={styles.chips}>
          <Chip label="メンバー：すべて" on={fMember === "all"} onPress={() => setFMember("all")} />
          {members.map((m) => <Chip key={m} label={m} on={fMember === m} onPress={() => setFMember(m)} />)}
        </View>
        <View style={styles.chips}>
          <Chip label="季節：すべて" on={fSeason === "all"} onPress={() => setFSeason("all")} />
          {SEASONS.map((s) => <Chip key={s} label={s} on={fSeason === s} onPress={() => setFSeason(s)} />)}
          <Chip label="種別：すべて" on={fKind === "all"} onPress={() => setFKind("all")} />
          {ITEM_CATEGORIES.map((c) => <Chip key={c} label={c} on={fKind === c} onPress={() => setFKind(c)} />)}
        </View>
        <View style={styles.chips}>
          <Chip label="シーン：すべて" on={fScene === "all"} onPress={() => setFScene("all")} />
          {sceneOptions.map((s) => <Chip key={s} label={s} on={fScene === s} onPress={() => setFScene(s)} />)}
        </View>
        {rows.map((b) => (
          <View key={b.id} style={styles.row}>
            <Text style={styles.rowTitle}>{b.title}</Text>
            <Text style={shared.meta}>{[b.member, b.season, b.kind, b.scene ?? ""].filter(Boolean).join(" ・ ") || "ジャンル未指定"}</Text>
            {!!b.memo && <Text style={styles.memo}>{b.memo}</Text>}
            <View style={styles.actions}>
              <Pressable onPress={() => Linking.openURL(b.url)} style={styles.openBtn}><Text style={styles.openText}>投稿を外部サイトで開く ↗</Text></Pressable>
              <Pressable onPress={() => removeBookmark(b.id)} style={styles.subBtn}><Text style={styles.subText}>削除</Text></Pressable>
            </View>
          </View>
        ))}
        {rows.length === 0 && <EmptyNote text="条件に合うブックマークはありません。投稿URLを保存してみてください。" />}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: "800", color: MUTED, marginTop: 16, marginBottom: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 },
  notice: { fontSize: 13, color: "#b00020", marginTop: 10 },
  addBtn: { backgroundColor: INK, paddingVertical: 15, alignItems: "center", marginTop: 20 },
  addText: { color: LIME, fontSize: 15, fontWeight: "800" },
  row: { borderTopWidth: 1, borderColor: LINE, paddingVertical: 16 },
  rowTitle: { fontSize: 16, fontWeight: "700", color: INK },
  memo: { fontSize: 14, color: INK, marginTop: 6, lineHeight: 20 },
  actions: { flexDirection: "row", flexWrap: "wrap", marginTop: 12 },
  openBtn: { backgroundColor: INK, paddingHorizontal: 14, paddingVertical: 10, marginRight: 8 },
  openText: { color: LIME, fontSize: 13, fontWeight: "800" },
  subBtn: { borderWidth: 1, borderColor: INK, paddingHorizontal: 14, paddingVertical: 10 },
  subText: { fontSize: 13, fontWeight: "700", color: INK },
});
