import React, { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { useApp } from "../../src/lib/store";
import { SCENES } from "../../src/lib/types";
import { Chip, GenderPicker, HeightPicker, INK, LimeButton, MUTED, shared } from "../../src/components/ui";
export default function Settings() {
  const { ready, loadError, settings, saveSettings, saved, itemStates, compareIds, customScenes, addScene, removeScene } = useApp();
  const router = useRouter();
  const [newScene, setNewScene] = useState("");
  const [sceneNotice, setSceneNotice] = useState("");
  const [confirmRemove, setConfirmRemove] = useState("");
  if (!ready) return <View style={styles.center}><ActivityIndicator color={INK} /><Text style={shared.meta}>読み込み中です</Text></View>;
  if (!settings.setupDone) return <Redirect href="/setup" />;
  const submitScene = async () => {
    const err = await addScene(newScene);
    if (err) { setSceneNotice(err); return; }
    setSceneNotice(`「${newScene.trim()}」を追加しました。探す・コーデ追加・ブックマークで使えます。`);
    setNewScene("");
  };
  return (
    <ScrollView style={shared.page}>
      <View style={shared.inner}>
        <Text style={shared.kicker}>SETTINGS</Text>
        <Text style={shared.title}>設定</Text>
        {!!loadError && <Text style={styles.error}>{loadError}</Text>}
        <Text style={shared.section}>性別</Text>
        <Text style={shared.meta}>コーデの優先表示、おすすめ候補、今日のおすすめ、おすすめサイズに使います。指定しない場合はすべて表示します。変更は自動で保存されます。</Text>
        <GenderPicker value={settings.gender ?? "none"} onChange={(g) => saveSettings({ ...settings, gender: g, setupDone: true })} />
        <Text style={shared.section}>身長</Text>
        <Text style={shared.meta}>おすすめサイズの表示に使います。変更は自動で保存されます。</Text>
        <HeightPicker value={settings.heightCm} onChange={(h) => saveSettings({ ...settings, heightCm: h, setupDone: true })} />
        <Text style={shared.section}>シーン</Text>
        <Text style={shared.meta}>コーデの場面です。探すの絞り込み、コーデ追加・編集、ブックマークのジャンルで共通に使えます。</Text>
        <Text style={styles.label}>標準シーン</Text>
        <View style={styles.chips}>
          {SCENES.map((s) => <Chip key={s} label={s} onPress={() => {}} />)}
        </View>
        <Text style={styles.label}>自分で追加したシーン</Text>
        {customScenes.length === 0 && <Text style={shared.meta}>まだありません。下から追加できます。</Text>}
        <View style={styles.chips}>
          {customScenes.map((s) => (
            <Chip key={s} label={`${s} ✕`} on={confirmRemove === s}
              onPress={() => setConfirmRemove(confirmRemove === s ? "" : s)} />
          ))}
        </View>
        {!!confirmRemove && (
          <View>
            <Text style={styles.error}>「{confirmRemove}」を削除しますか。そのシーンの自分のコーデは「未分類」になり、ブックマークのシーン指定は外れます。コーデ自体は消えません。</Text>
            <Pressable onPress={async () => { await removeScene(confirmRemove); setSceneNotice(`「${confirmRemove}」を削除しました。`); setConfirmRemove(""); }}>
              <Text style={[shared.link, { marginTop: 10 }]}>削除する</Text>
            </Pressable>
            <Pressable onPress={() => setConfirmRemove("")}>
              <Text style={[shared.link, { marginTop: 10 }]}>やめる</Text>
            </Pressable>
          </View>
        )}
        <TextInput style={[shared.input, { marginTop: 16 }]} placeholder="新しいシーン名（例：聖地巡礼）"
          value={newScene} onChangeText={setNewScene} maxLength={20} />
        {!!sceneNotice && <Text style={styles.notice}>{sceneNotice}</Text>}
        <Pressable onPress={submitScene} style={styles.addBtn}><Text style={styles.addText}>シーンを追加</Text></Pressable>
        <Text style={shared.section}>保存データ</Text>
        <Text style={shared.meta}>
          保存したコーデ {saved.length}件 ・ 手持ち/欲しい {Object.keys(itemStates).length}件 ・ 比較対象 {compareIds.length}件 ・ 追加シーン {customScenes.length}件
        </Text>
        <Text style={shared.meta}>すべて端末内に保存されます。ログインは不要です。</Text>
        <View style={{ height: 24 }} />
        <LimeButton label="初期設定をやり直す" onPress={() => router.push("/setup")} />
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" },
  error: { fontSize: 13, color: "#b00020", marginTop: 10, lineHeight: 19 },
  notice: { fontSize: 13, color: INK, marginTop: 10, lineHeight: 19 },
  label: { fontSize: 13, fontWeight: "800", color: MUTED, marginTop: 18, marginBottom: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap" },
  addBtn: { borderWidth: 1, borderColor: INK, paddingVertical: 13, alignItems: "center", marginTop: 14 },
  addText: { fontSize: 14, fontWeight: "800", color: INK },
});
