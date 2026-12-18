import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { useApp } from "../../src/lib/store";
import { COORD_IMAGES } from "../../src/data/assets";
import { Chip, EmptyNote, INK, LIME, LINE, MUTED, PhotoBlock, shared } from "../../src/components/ui";
import { CoordRow } from "../../src/components/coord-row";
import { BUDGET_OPTIONS, EMPTY_FILTERS, SORT_OPTIONS, coordTargetGender, filterByGender, filterCoords, genderMatch, idolGenderAllowed, seasonForDate, sortCoords, todayPick, uniqueValues, type CoordFilters, type SortMode } from "../../src/lib/coords";
import { TARGET_GENDER_OPTIONS, genderLabel, targetGenderLabel } from "../../src/lib/types";
import { formatDateTime, isNewCoord, nextUpdateAt } from "../../src/lib/auto-coords";
export default function Explore() {
  const { ready, loadError, settings, idols, saved, itemStates, compareIds, clearCompare, coords: allCoords, scenes: sceneOptions, coordMetas, recentIds, searchHistory, addSearchHistory, clearSearchHistory, updateInfo, runCoordUpdate } = useApp();
  const router = useRouter();
  const [filters, setFilters] = useState<CoordFilters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<SortMode>("rank");
  const [updateNotice, setUpdateNotice] = useState("");
  const set = (patch: Partial<CoordFilters>) => setFilters((f) => ({ ...f, ...patch }));
  // 性別設定を変えたら、前の性別の対象・アイドル絞り込みを引き継がない
  useEffect(() => { setFilters((f) => ({ ...f, targetGender: "all", idolId: "all" })); }, [settings.gender]);
  const archived = useMemo(() => new Set(saved.filter((s) => s.category === "アーカイブ").map((s) => s.coordId)), [saved]);
  const visible = useMemo(() => filterByGender(allCoords.filter((c) => !archived.has(c.id)), settings.gender, idols), [allCoords, archived, settings.gender, idols]);
  const coords = useMemo(() => sortCoords(filterCoords(visible, idols, filters, itemStates, coordMetas), sort, itemStates, settings.gender, idols), [visible, idols, filters, sort, itemStates, settings.gender, coordMetas]);
  const seasons = uniqueValues(allCoords.map((c) => c.season));
  const scenes = uniqueValues([...sceneOptions, ...allCoords.map((c) => c.scene)]);
  const categories = uniqueValues(allCoords.flatMap((c) => c.items.map((i) => i.category)));
  const newCoords = useMemo(() => visible.filter((c) => isNewCoord(c)).sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)), [visible]);
  const today = useMemo(() => todayPick(visible, itemStates, new Date(), settings.gender, idols), [visible, itemStates, settings.gender, idols]);
  const recommended = useMemo(() => {
    if (filters.idolId === "all") return [];
    const mine = visible.filter((c) => c.idolId === filters.idolId);
    const seasonsOf = new Set(mine.map((c) => c.season)); const scenesOf = new Set(mine.map((c) => c.scene));
    return visible.filter((c) => c.idolId !== filters.idolId)
      .map((c) => ({ c, s: c.total + (seasonsOf.has(c.season) ? 8 : 0) + (scenesOf.has(c.scene) ? 8 : 0) + genderMatch(c, settings.gender, idols) * 10 }))
      .sort((a, b) => b.s - a.s).slice(0, 4).map((x) => x.c);
  }, [visible, filters.idolId, settings.gender, idols]);
  if (!ready) return <View style={styles.center}><ActivityIndicator color={INK} /><Text style={shared.meta}>読み込み中です</Text></View>;
  if (!settings.setupDone) return <Redirect href="/setup" />;
  const prioritized = sortCoords(visible, "rank", itemStates, settings.gender, idols);
  const top = prioritized[0];
  const orderedIdols = idols.filter((i) => idolGenderAllowed(i, settings.gender));
  const femaleSampleCount = visible.filter((c) => coordTargetGender(c, idols) === "female").length;
  const idolName = (id: string) => idols.find((i) => i.id === id)?.name ?? "";
  const hasFilter = JSON.stringify(filters) !== JSON.stringify(EMPTY_FILTERS);
  return (
    <ScrollView style={shared.page}>
      <View style={shared.inner}>
        <Text style={shared.kicker}>K-POP LOOKBOOK</Text>
        <Text style={shared.title}>推しの私服を、{"\n"}自分の身長で着る。</Text>
        <Text style={shared.meta}>性別 {genderLabel(settings.gender)} ・ 身長 {settings.heightCm}cm で表示中（設定タブで変更できます）</Text>
        {settings.gender === "female" && (
          <Text style={shared.meta}>女性設定のため、女性向け＋ユニセックスのコーデだけ表示しています（男性向けは表示しません）。女性向けは現在{femaleSampleCount}件です。アイドルタブで女性アイドルを選ぶとおすすめコーデが自動追加されます。</Text>
        )}
        {settings.gender === "male" && (
          <Text style={shared.meta}>男性設定のため、男性向け＋ユニセックスのコーデだけ表示しています（女性向けは表示しません）。</Text>
        )}
        {visible.length === 0 && (
          <EmptyNote text="表示できるコーデがまだありません。アイドルを選ぶとおすすめコーデが自動追加されます。"
            actionLabel="アイドルを選んでコーデを自動追加" onAction={() => router.push("/(tabs)/idols")} />
        )}
        {!!loadError && <Text style={styles.error}>{loadError}</Text>}
        {today && (
          <Pressable onPress={() => router.push(`/coord/${today.id}`)} style={styles.todayCard}>
            <Text style={styles.todayKicker}>今日のおすすめ（{seasonForDate(new Date())}・手持ちを考慮）</Text>
            <Text style={styles.todayTitle}>{today.title}</Text>
            <Text style={shared.meta}>{idolName(today.idolId)} ・ {today.season} ・ {today.scene} ・ あと買う分 ¥{today.items.filter((i) => itemStates[i.id] !== "owned").reduce((s, i) => s + i.priceYen, 0).toLocaleString()}</Text>
          </Pressable>
        )}
        <Text style={shared.meta}>
          コーデ自動更新：{settings.updateInterval === "manual" ? "手動のみ" : settings.updateInterval === "daily" ? "毎日" : "週1回一斉"} ・ 最終更新 {formatDateTime(updateInfo.lastUpdatedAt)}
          {nextUpdateAt(settings.updateInterval, updateInfo.lastUpdatedAt) ? ` ・ 次回 ${formatDateTime(nextUpdateAt(settings.updateInterval, updateInfo.lastUpdatedAt)!)}ごろ` : ""}
        </Text>
        {!!updateNotice && <Text style={shared.meta}>{updateNotice}</Text>}
        <Pressable accessibilityRole="button" accessibilityLabel="今すぐコーデを更新する" style={styles.addBtn}
          onPress={async () => { const r = await runCoordUpdate(); setUpdateNotice(r.added > 0 ? `新着コーデを${r.added}件追加しました。` : "追加できる新しいコーデはありませんでした。"); }}>
          <Text style={styles.addText}>今すぐ更新する</Text>
        </Pressable>
        {newCoords.length > 0 && (
          <View>
            <Text style={shared.section}>新着コーデ（{newCoords.length}件）</Text>
            <Text style={shared.meta}>自動更新で追加されたおすすめコーデ（アレンジ提案）です。本人の新しい私服写真ではありません。</Text>
            {newCoords.slice(0, 10).map((c) => <CoordRow key={"new-" + c.id} coord={c} />)}
          </View>
        )}
        <Pressable onPress={() => router.push("/coord/new")} style={styles.addBtn}>
          <Text style={styles.addText}>＋ 自分のコーデを追加</Text>
        </Pressable>
      </View>
      {top && (
        <Pressable onPress={() => router.push(`/coord/${top.id}`)}>
          <PhotoBlock source={top.photoAssetKey ? COORD_IMAGES[top.photoAssetKey] : undefined} uri={top.photoUrl} label={`${idolName(top.idolId)} — ${top.title}`} height={360} />
          <View style={[shared.inner, { paddingTop: 16, paddingBottom: 0 }]}>
            <Text style={styles.rank}>No.1 / {top.total}点</Text>
            <Text style={styles.topTitle}>{top.title}</Text>
            <Text style={shared.meta}>{idolName(top.idolId)} ・ {targetGenderLabel(coordTargetGender(top, idols))} ・ {top.season} ・ {top.scene} ・ {top.sourceKind}</Text>
          </View>
        </Pressable>
      )}
      <View style={shared.inner}>
        <Text style={shared.section}>探す</Text>
        <TextInput style={shared.input} placeholder="アイドル名・グループ・アイテム名・メモ・タグで検索" accessibilityLabel="コーデ検索"
          value={filters.query} onChangeText={(query) => set({ query })}
          onSubmitEditing={() => addSearchHistory(filters.query)} returnKeyType="search" />
        {searchHistory.length > 0 && !filters.query && (
          <View>
            <Text style={styles.filterLabel}>検索履歴</Text>
            <View style={styles.chips}>
              {searchHistory.map((h) => <Chip key={h} label={h} onPress={() => set({ query: h })} />)}
              <Chip label="履歴を消す" onPress={clearSearchHistory} />
            </View>
          </View>
        )}
        <Text style={styles.filterLabel}>アイドル</Text>
        <View style={styles.chips}>
          <Chip label="全員" on={filters.idolId === "all"} onPress={() => set({ idolId: "all" })} />
          {orderedIdols.map((i) => <Chip key={i.id} label={i.name} on={filters.idolId === i.id} onPress={() => set({ idolId: i.id })} />)}
        </View>
        <Text style={styles.filterLabel}>対象</Text>
        <View style={styles.chips}>
          <Chip label={settings.gender === "female" ? "女性向け＋ユニセックス" : settings.gender === "male" ? "男性向け＋ユニセックス" : "すべて"}
            on={filters.targetGender === "all"} onPress={() => set({ targetGender: "all" })} />
          {TARGET_GENDER_OPTIONS
            .filter((o) => !settings.gender || settings.gender === "none" || o.value === settings.gender || o.value === "unisex")
            .map((o) => <Chip key={o.value} label={o.label} on={filters.targetGender === o.value} onPress={() => set({ targetGender: o.value })} />)}
        </View>
        <Text style={styles.filterLabel}>季節</Text>
        <View style={styles.chips}>
          <Chip label="すべて" on={filters.season === "all"} onPress={() => set({ season: "all" })} />
          {seasons.map((s) => <Chip key={s} label={s} on={filters.season === s} onPress={() => set({ season: s })} />)}
        </View>
        <Text style={styles.filterLabel}>シーン</Text>
        <View style={styles.chips}>
          <Chip label="すべて" on={filters.scene === "all"} onPress={() => set({ scene: "all" })} />
          {scenes.map((s) => <Chip key={s} label={s} on={filters.scene === s} onPress={() => set({ scene: s })} />)}
        </View>
        <Text style={styles.filterLabel}>アイテム種別</Text>
        <View style={styles.chips}>
          <Chip label="すべて" on={filters.category === "all"} onPress={() => set({ category: "all" })} />
          {categories.map((s) => <Chip key={s} label={s} on={filters.category === s} onPress={() => set({ category: s })} />)}
        </View>
        <Text style={styles.filterLabel}>予算（あと買う分）</Text>
        <View style={styles.chips}>
          {BUDGET_OPTIONS.map((b) => <Chip key={b.value} label={b.label} on={filters.budget === b.value} onPress={() => set({ budget: b.value })} />)}
        </View>
        <Text style={styles.filterLabel}>並び替え</Text>
        <View style={styles.chips}>
          {SORT_OPTIONS.map((o) => <Chip key={o.value} label={o.label} on={sort === o.value} onPress={() => setSort(o.value)} />)}
        </View>
        {hasFilter && <Pressable onPress={() => setFilters(EMPTY_FILTERS)}><Text style={shared.link}>条件をすべて解除する</Text></Pressable>}
        <Text style={shared.section}>ランキング（{coords.length}件）</Text>
        {coords.map((c, i) => <CoordRow key={c.id} coord={c} displayRank={sort === "rank" ? i + 1 : undefined} />)}
        {coords.length === 0 && <EmptyNote text="条件に合うコーデがありません。検索語や絞り込みを変えるか、自分のコーデを追加してみてください。"
          actionLabel="条件をすべて解除する" onAction={() => setFilters(EMPTY_FILTERS)} />}
        {recommended.length > 0 && (
          <View>
            <Text style={shared.section}>おすすめ候補</Text>
            <Text style={shared.meta}>{idolName(filters.idolId)}と似た季節・シーンや、採点の高い他のアイドルのコーデです。</Text>
            {recommended.map((c) => <CoordRow key={"rec-" + c.id} coord={c} />)}
          </View>
        )}
        {recentIds.length > 0 && (
          <View>
            <Text style={shared.section}>最近見たコーデ</Text>
            {recentIds.map((rid) => visible.find((c) => c.id === rid)).filter(Boolean).slice(0, 5)
              .map((c) => <CoordRow key={"recent-" + c!.id} coord={c!} />)}
          </View>
        )}
        {compareIds.length > 0 && (
          <View style={styles.compareBar}>
            <Text style={styles.compareText}>比較対象 {compareIds.length}/3件</Text>
            <Pressable onPress={() => router.push("/compare")} style={styles.compareBtn}><Text style={styles.compareBtnText}>比較する</Text></Pressable>
            <Pressable onPress={clearCompare}><Text style={shared.link}>解除</Text></Pressable>
          </View>
        )}
        <Text style={[shared.meta, { marginTop: 32 }]}>保存・手持ち・比較の状態は端末内に保存されます。価格・在庫は変わることがあります。写真と商品は出典・色チェックを通したものだけ掲載します。</Text>
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" },
  error: { fontSize: 13, color: "#b00020", marginTop: 10 },
  rank: { fontSize: 14, fontWeight: "800", fontStyle: "italic", color: INK },
  topTitle: { fontSize: 26, fontWeight: "800", color: INK, marginTop: 6 },
  filterLabel: { fontSize: 13, fontWeight: "800", color: MUTED, marginTop: 16, marginBottom: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap" },
  compareBar: { flexDirection: "row", alignItems: "center", borderTopWidth: 2, borderColor: INK, paddingTop: 16, marginTop: 24 },
  compareText: { fontSize: 14, fontWeight: "700", color: INK, flex: 1 },
  compareBtn: { backgroundColor: LIME, paddingHorizontal: 16, paddingVertical: 10, marginRight: 14 },
  compareBtnText: { fontSize: 14, fontWeight: "800", color: INK },
  todayCard: { borderWidth: 2, borderColor: INK, backgroundColor: LIME, padding: 16, marginTop: 20 },
  todayKicker: { fontSize: 12, fontWeight: "800", letterSpacing: 1, color: INK },
  todayTitle: { fontSize: 20, fontWeight: "800", color: INK, marginTop: 6 },
  addBtn: { borderWidth: 1, borderColor: INK, paddingVertical: 13, alignItems: "center", marginTop: 14 },
  addText: { fontSize: 14, fontWeight: "800", color: INK },
});
