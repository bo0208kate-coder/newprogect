import React, { useState } from "react";
import { ActivityIndicator, Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { useApp } from "../../src/lib/store";
import { EmptyNote, INK, LINE, LimeButton, TargetGenderPicker, shared } from "../../src/components/ui";
import { fetchIdolPhoto } from "../../src/lib/photo";
import { genderLabel, targetGenderLabel, type Idol, type TargetGender } from "../../src/lib/types";
import { GROUP_CANDIDATES, searchGroups, type GroupCandidate, type IdolCandidate } from "../../src/data/idol-candidates";
import { Chip } from "../../src/components/ui";
export default function Idols() {
  const { ready, settings, idols, addIdol, updateIdol, removeIdol, coords: allCoords, addAutoCoords } = useApp();
  const [name, setName] = useState(""); const [group, setGroup] = useState("");
  const [memo, setMemo] = useState(""); const [photoUrl, setPhotoUrl] = useState("");
  const [status, setStatus] = useState("");
  const [generatingId, setGeneratingId] = useState("");
  const [editing, setEditing] = useState<Idol | null>(null);
  const [gender, setGender] = useState<TargetGender>(settings.gender === "female" ? "female" : settings.gender === "male" ? "male" : "unisex");
  const [confirmDeleteId, setConfirmDeleteId] = useState("");
  const [groupQuery, setGroupQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<GroupCandidate | null>(null);
  const router = useRouter();
  if (!ready) return <View style={styles.center}><ActivityIndicator color={INK} /><Text style={shared.meta}>読み込み中です</Text></View>;
  if (!settings.setupDone) return <Redirect href="/setup" />;
  const groupCandidates = searchGroups(groupQuery, settings.gender, 30);
  const registeredNames = new Set(idols.map((i) => i.name.trim().toLowerCase()));
  async function autoAddCoords(idol: Idol): Promise<string> {
    setGeneratingId(idol.id);
    try {
      const r = await addAutoCoords(idol);
      const shortage = r.femaleItemShortage ? "（女性向け商品が不足のためユニセックス商品で構成）" : "";
      return r.added > 0
        ? `おすすめコーデを${r.added}件自動追加しました${shortage}`
        : `おすすめコーデは追加済みです（全${r.total}件）`;
    } finally { setGeneratingId(""); }
  }
  async function registerCandidate(c: IdolCandidate) {
    const idol: Idol = { id: `user-${Date.now()}`, name: c.name, groupName: c.groupName, memo: "", gender: c.gender, photoStatus: "loading", isSample: false };
    await addIdol(idol);
    const coordMsg = await autoAddCoords(idol);
    setStatus(`${c.name}を登録しました。${coordMsg}。写真を探しています…`);
    try {
      const hit = await fetchIdolPhoto(idol.name, idol.groupName);
      if (hit) { await updateIdol({ ...idol, photoUrl: hit.photoUrl, photoSourceUrl: hit.sourceUrl, photoSourceLabel: hit.label, photoStatus: "found" }); setStatus(`${c.name}を登録し、写真と${coordMsg}`); }
      else { await updateIdol({ ...idol, photoStatus: "not_found" }); setStatus(`${c.name}を登録しました。${coordMsg}。写真は見つかりませんでした`); }
    } catch { await updateIdol({ ...idol, photoStatus: "failed" }); setStatus(`${c.name}を登録しました。${coordMsg}。写真の取得に失敗しました`); }
  }
  async function register() {
    if (!name.trim()) { setStatus("名前を入力してください"); return; }
    const base: Idol = editing ?? { id: `user-${Date.now()}`, name: name.trim(), groupName: group.trim(), memo: memo.trim(), gender, photoUrl: photoUrl.trim() || undefined, photoStatus: photoUrl.trim() ? "found" : "loading", isSample: false };
    const idol: Idol = { ...base, name: name.trim(), groupName: group.trim(), memo: memo.trim(), gender, photoUrl: photoUrl.trim() || base.photoUrl };
    if (editing) await updateIdol(idol); else await addIdol(idol);
    const coordMsg = editing ? "" : await autoAddCoords(idol);
    setStatus(editing ? "保存しました" : `保存しました。${coordMsg}`); setEditing(null);
    if (!idol.photoUrl) {
      setStatus("写真を探しています…");
      try {
        const hit = await fetchIdolPhoto(idol.name, idol.groupName);
        if (hit) { await updateIdol({ ...idol, photoUrl: hit.photoUrl, photoSourceUrl: hit.sourceUrl, photoSourceLabel: hit.label, photoStatus: "found" }); setStatus("写真を自動で追加しました"); }
        else { await updateIdol({ ...idol, photoStatus: "not_found" }); setStatus("写真が見つかりませんでした。写真URLを手入力してください"); }
      } catch { await updateIdol({ ...idol, photoStatus: "failed" }); setStatus("写真の取得に失敗しました。写真URLを手入力してください"); }
    }
    setName(""); setGroup(""); setMemo(""); setPhotoUrl("");
  }
  return (
    <ScrollView style={shared.page}>
      <View style={shared.inner}>
        <Text style={shared.kicker}>IDOLS</Text>
        <Text style={shared.title}>アイドル</Text>
        {!editing && (
          <View>
            <Text style={shared.section}>グループから選ぶ</Text>
            <Text style={shared.meta}>全{GROUP_CANDIDATES.length}グループから探せます。グループ名を入力して候補から選び、そのグループのメンバーだけが表示されます。メンバーをタップすると登録でき、写真とおすすめコーデも自動追加されます。</Text>
            <TextInput style={[shared.input, { marginTop: 10 }]} placeholder="グループ名を入力（例：RIIZE、セブチ、aespa）" value={groupQuery}
              onChangeText={(v) => { setGroupQuery(v); setSelectedGroup(null); }} autoCapitalize="none" />
            {!selectedGroup && (
              <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 10 }}>
                {groupCandidates.map((g) => (
                  <Chip key={g.name} label={`${g.name}（${g.members.length}人）`} on={false}
                    onPress={() => { setSelectedGroup(g); setGroupQuery(g.name); }} />
                ))}
                {groupCandidates.length === 0 && <Text style={shared.meta}>候補にありません。下の手入力で登録してください。</Text>}
              </View>
            )}
            {selectedGroup && (
              <View>
                <Text style={[shared.meta, { marginTop: 12 }]}>{selectedGroup.name}のメンバー（{selectedGroup.members.length}人）</Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 8 }}>
                  {selectedGroup.members.map((m) => {
                    const done = registeredNames.has(m.trim().toLowerCase());
                    return <Chip key={m} label={done ? `${m} ✓登録済み` : `${m} ＋`} on={done}
                      onPress={() => { if (!done) registerCandidate({ name: m, groupName: selectedGroup.name, gender: selectedGroup.gender }); }} />;
                  })}
                </View>
                <Pressable onPress={() => { setSelectedGroup(null); setGroupQuery(""); }} accessibilityRole="button" accessibilityLabel="グループ選択を解除">
                  <Text style={[shared.link, { marginTop: 10 }]}>別のグループを選ぶ</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}
        <Text style={shared.section}>{editing ? "推しを編集" : "手入力で登録（候補にない場合）"}</Text>
        <TextInput style={shared.input} placeholder="名前（例：ミンギュ）" value={name} onChangeText={setName} />
        <TextInput style={shared.input} placeholder="グループ（例：SEVENTEEN）" value={group} onChangeText={setGroup} />
        <Text style={shared.meta}>性別向け（おすすめやコーデの優先表示に使います）</Text>
        <TargetGenderPicker value={gender} onChange={setGender} />
        <TextInput style={shared.input} placeholder="メモ（任意）" value={memo} onChangeText={setMemo} />
        <TextInput style={shared.input} placeholder="写真URL（任意。空欄なら自動で探します）" value={photoUrl} onChangeText={setPhotoUrl} autoCapitalize="none" />
        {!!status && <Text style={shared.meta}>{status}</Text>}
        <View style={{ height: 12 }} />
        <LimeButton label={editing ? "編集を保存" : "登録する"} onPress={register} />
        {editing && <Pressable onPress={() => { setEditing(null); setName(""); setGroup(""); setMemo(""); setPhotoUrl(""); }}><Text style={[shared.link, { marginTop: 14 }]}>編集をやめる</Text></Pressable>}
        <Text style={shared.section}>登録済み</Text>
        {idols.map((i) => (
          <View key={i.id} style={styles.row}>
            {i.photoUrl ? <Image source={{ uri: i.photoUrl }} style={styles.thumb} /> : null}
            <View style={{ flex: 1 }}>
              <Pressable onPress={() => router.push(`/idol/${i.id}`)} accessibilityRole="button" accessibilityLabel={`${i.name}の詳細を開く`}>
                <Text style={styles.rowTitle}>{i.name}（{i.groupName}） ・ {targetGenderLabel(i.gender)}{i.isSample ? " ・ サンプル" : ""}</Text>
              </Pressable>
              <Text style={shared.meta}>
                コーデ {allCoords.filter((c) => c.idolId === i.id).length}件
                {i.memo ? ` ・ ${i.memo}` : ""}{i.photoSourceLabel ? ` ・ 写真: ${i.photoSourceLabel}` : ""}
              </Text>
              {i.photoSourceUrl ? <Pressable onPress={() => Linking.openURL(i.photoSourceUrl!)}><Text style={shared.link}>写真の出典を開く</Text></Pressable> : null}
            </View>
            <Pressable disabled={generatingId === i.id} onPress={async () => setStatus(`${i.name}：${await autoAddCoords(i)}`)}>
              <Text style={[shared.link, { marginRight: 12 }]}>{generatingId === i.id ? "生成中…" : "コーデ自動追加"}</Text>
            </Pressable>
            {!i.isSample && (
              <>
                <Pressable onPress={() => { setEditing(i); setName(i.name); setGroup(i.groupName); setMemo(i.memo ?? ""); setPhotoUrl(i.photoUrl ?? ""); setGender(i.gender ?? "unisex"); }}><Text style={shared.link}>編集</Text></Pressable>
                {confirmDeleteId === i.id ? (
                  <Pressable onPress={async () => { await removeIdol(i.id); setConfirmDeleteId(""); setStatus(`${i.name}を削除しました。自動追加コーデも削除しました。`); }}>
                    <Text style={[shared.link, { marginLeft: 12, color: "#b00020" }]}>本当に削除</Text>
                  </Pressable>
                ) : (
                  <Pressable onPress={() => setConfirmDeleteId(i.id)} accessibilityRole="button" accessibilityLabel={`${i.name}を削除`}>
                    <Text style={[shared.link, { marginLeft: 12 }]}>削除</Text>
                  </Pressable>
                )}
              </>
            )}
          </View>
        ))}
        {idols.length === 0 && <EmptyNote text="登録されたアイドルはいません。" />}
        <Text style={[shared.meta, { marginTop: 32 }]}>登録すると、カタログの実商品で組んだおすすめコーデ（アレンジ提案）が自動で追加されます。本人の私服写真の再現ではありません。登録内容とコーデは端末内に保存されます。</Text>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" },
  row: { flexDirection: "row", alignItems: "center", borderTopWidth: 1, borderColor: LINE, paddingVertical: 16 },
  thumb: { width: 44, height: 44, marginRight: 12 },
  rowTitle: { fontSize: 16, fontWeight: "700", color: INK },
});
