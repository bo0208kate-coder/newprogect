import React, { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { useApp } from "../../src/lib/store";
import { SCENES, UPDATE_INTERVAL_OPTIONS } from "../../src/lib/types";
import { formatDateTime, nextUpdateAt } from "../../src/lib/auto-coords";
import { Chip, GenderPicker, HeightPicker, INK, LimeButton, MUTED, shared } from "../../src/components/ui";
export default function Settings() {
  const { ready, loadError, settings, saveSettings, saved, itemStates, compareIds, customScenes, addScene, removeScene, exportBackup, importBackup, resetAll, userCoords, bookmarks, wearLogs, updateInfo, runCoordUpdate } = useApp();
  const router = useRouter();
  const [newScene, setNewScene] = useState("");
  const [sceneNotice, setSceneNotice] = useState("");
  const [confirmRemove, setConfirmRemove] = useState("");
  const [backupText, setBackupText] = useState("");
  const [backupNotice, setBackupNotice] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmImport, setConfirmImport] = useState(false);
  const [updateNotice, setUpdateNotice] = useState("");
  const [updating, setUpdating] = useState(false);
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
        <Text style={shared.section}>コーデ自動更新</Text>
        <Text style={shared.meta}>登録アイドル全員分をまとめて、同じタイミングで一斉に更新します（既定は週1回）。アプリを開いたときに前回更新から間隔が経っていれば、新着コーデが自動で追加されます。これは本人の新しい私服写真の取得ではなく、カタログの実商品で組んだおすすめコーデ（アレンジ提案）の追加です。</Text>
        <View style={styles.chips}>
          {UPDATE_INTERVAL_OPTIONS.map((o) => (
            <Chip key={o.value} label={o.label} on={(settings.updateInterval ?? "weekly") === o.value}
              onPress={() => saveSettings({ ...settings, updateInterval: o.value, setupDone: true })} />
          ))}
        </View>
        <Text style={shared.meta}>
          最終更新：{formatDateTime(updateInfo.lastUpdatedAt)}{updateInfo.lastUpdatedAt ? `（${updateInfo.lastAdded}件追加）` : ""}
          {nextUpdateAt(settings.updateInterval, updateInfo.lastUpdatedAt)
            ? `\n次回更新予定：${formatDateTime(nextUpdateAt(settings.updateInterval, updateInfo.lastUpdatedAt)!)}ごろ（アプリを開いたとき）`
            : "\n次回更新予定：手動のみのため自動更新しません"}
        </Text>
        {!!updateNotice && <Text style={styles.notice}>{updateNotice}</Text>}
        <Pressable accessibilityRole="button" accessibilityLabel="今すぐコーデを更新する" style={styles.addBtn} disabled={updating}
          onPress={async () => {
            setUpdating(true);
            const r = await runCoordUpdate();
            setUpdating(false);
            setUpdateNotice(r.added > 0 ? `全員分を一斉更新し、新着コーデを${r.added}件追加しました。探すタブの新着で確認できます。` : "更新しましたが、追加できる新しいコーデはありませんでした。");
          }}>
          <Text style={styles.addText}>{updating ? "更新中です" : "今すぐ全員分を更新する"}</Text>
        </Pressable>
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
        <Text style={shared.meta}>すべて端末内に保存されます。ログインは不要です。登録コーデ {userCoords.length}件 ・ ブックマーク {bookmarks.length}件 ・ 着用記録 {wearLogs.length}件</Text>
        <Text style={shared.section}>バックアップ</Text>
        <Text style={shared.meta}>機種変更や再インストールに備えて、設定・登録アイドル・保存コーデ・手持ち・ブックマーク・着用記録・メモ／タグなどをJSONテキストで書き出せます。読み込むと現在のデータは上書きされます。</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="バックアップを書き出す" style={styles.addBtn}
          onPress={async () => {
            const text = JSON.stringify(exportBackup());
            setBackupText(text);
            try { await Share.share({ message: text }); setBackupNotice("共有シートを開きました。メモアプリ等に保存してください。下の欄からもコピーできます。"); }
            catch { setBackupNotice("下の欄のテキストを長押しで選択してコピーし、メモアプリ等に保存してください。"); }
          }}>
          <Text style={styles.addText}>バックアップを書き出す（共有）</Text>
        </Pressable>
        <TextInput style={[shared.input, { marginTop: 16, minHeight: 80 }]} multiline
          placeholder="書き出したJSONがここに表示されます。読み込む場合は、保存したJSONをここに貼り付けてください"
          accessibilityLabel="バックアップJSON"
          value={backupText} onChangeText={(t) => { setBackupText(t); setConfirmImport(false); }} autoCapitalize="none" />
        {!!backupNotice && <Text style={styles.notice}>{backupNotice}</Text>}
        {!confirmImport ? (
          <Pressable accessibilityRole="button" accessibilityLabel="バックアップを読み込む" style={styles.addBtn}
            onPress={() => {
              if (!backupText.trim()) { setBackupNotice("読み込むJSONを貼り付けてください。"); return; }
              setConfirmImport(true);
              setBackupNotice("現在のデータを上書きして読み込みます。よければ「上書きして読み込む」を押してください。");
            }}>
            <Text style={styles.addText}>バックアップを読み込む</Text>
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel="上書きして読み込む" style={styles.dangerBtn}
            onPress={async () => {
              const err = await importBackup(backupText);
              setConfirmImport(false);
              setBackupNotice(err || "バックアップを読み込みました。");
            }}>
            <Text style={styles.dangerText}>上書きして読み込む</Text>
          </Pressable>
        )}
        <Text style={shared.section}>ヘルプ・規約</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="使い方・利用規約・プライバシーを開く" style={styles.addBtn}
          onPress={() => router.push("/help")}>
          <Text style={styles.addText}>使い方・利用規約・プライバシー・アプリ情報</Text>
        </Pressable>
        <Text style={shared.section}>データリセット</Text>
        <Text style={shared.meta}>設定・登録アイドル・保存コーデ・手持ち・ブックマーク・着用記録・メモ／タグ・検索履歴など、端末内の全データを削除して初期状態に戻します。サンプルコーデは残ります。</Text>
        {!confirmReset ? (
          <Pressable accessibilityRole="button" accessibilityLabel="全データをリセット" style={styles.addBtn}
            onPress={() => setConfirmReset(true)}>
            <Text style={styles.addText}>全データをリセットする</Text>
          </Pressable>
        ) : (
          <View>
            <Text style={styles.error}>本当に削除しますか。元に戻せません。必要な場合は先にバックアップを書き出してください。</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="削除して初期状態に戻す" style={styles.dangerBtn}
              onPress={async () => { await resetAll(); setConfirmReset(false); router.replace("/setup"); }}>
              <Text style={styles.dangerText}>削除して初期状態に戻す</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="リセットをやめる" onPress={() => setConfirmReset(false)}>
              <Text style={[shared.link, { marginTop: 12 }]}>やめる</Text>
            </Pressable>
          </View>
        )}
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
  dangerBtn: { borderWidth: 1, borderColor: "#b00020", paddingVertical: 13, alignItems: "center", marginTop: 14 },
  dangerText: { fontSize: 14, fontWeight: "800", color: "#b00020" },
});
