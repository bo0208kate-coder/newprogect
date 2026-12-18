import type { Coord, Idol, ItemStates } from "./types";
export type BudgetMode = "all" | "ownedOnly" | "5000" | "10000";
export const BUDGET_OPTIONS: { value: BudgetMode; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "ownedOnly", label: "手持ちのみ" },
  { value: "5000", label: "あと5,000円以内" },
  { value: "10000", label: "あと1万円以内" },
];
export type CoordFilters = {
  query: string; idolId: string; season: string; scene: string; category: string; budget: BudgetMode;
};
export const EMPTY_FILTERS: CoordFilters = { query: "", idolId: "all", season: "all", scene: "all", category: "all", budget: "all" };
export function ownedCount(coord: Coord, states: ItemStates): number {
  return coord.items.filter((i) => states[i.id] === "owned").length;
}
export function remainingYen(coord: Coord, states: ItemStates): number {
  return coord.items.filter((i) => states[i.id] !== "owned").reduce((s, i) => s + i.priceYen, 0);
}
export function totalYen(coord: Coord): number {
  return coord.items.reduce((s, i) => s + i.priceYen, 0);
}
export function filterCoords(coords: Coord[], idols: Idol[], f: CoordFilters, states: ItemStates = {}): Coord[] {
  const q = f.query.trim().toLowerCase();
  return coords.filter((c) => {
    if (f.idolId !== "all" && c.idolId !== f.idolId) return false;
    if (f.season !== "all" && c.season !== f.season) return false;
    if (f.scene !== "all" && c.scene !== f.scene) return false;
    if (f.category !== "all" && !c.items.some((i) => i.category === f.category)) return false;
    if (f.budget !== "all") {
      const rest = remainingYen(c, states);
      if (f.budget === "ownedOnly" && rest > 0) return false;
      if (f.budget === "5000" && rest > 5000) return false;
      if (f.budget === "10000" && rest > 10000) return false;
    }
    if (!q) return true;
    const idol = idols.find((i) => i.id === c.idolId);
    const hay = [c.title, c.note ?? "", c.scene, c.season, idol?.name ?? "", idol?.groupName ?? "",
      ...c.items.flatMap((i) => [i.name, i.store, i.category, i.color])].join(" ").toLowerCase();
    return q.split(/\s+/).every((w) => hay.includes(w));
  });
}
export type SortMode = "rank" | "owned" | "remaining";
export function sortCoords(coords: Coord[], mode: SortMode, states: ItemStates): Coord[] {
  const list = [...coords];
  if (mode === "owned") list.sort((a, b) => ownedCount(b, states) - ownedCount(a, states) || a.rankOrder - b.rankOrder);
  else if (mode === "remaining") list.sort((a, b) => remainingYen(a, states) - remainingYen(b, states) || a.rankOrder - b.rankOrder);
  else list.sort((a, b) => a.rankOrder - b.rankOrder);
  return list;
}
export function uniqueValues(values: string[]): string[] {
  return [...new Set(values)];
}

export function seasonForDate(d: Date): Coord["season"] {
  const m = d.getMonth() + 1;
  if (m === 12 || m <= 2) return "冬";
  if (m >= 6 && m <= 8) return "夏";
  return "春秋";
}
// 今日のおすすめ: 今の季節と手持ちを考慮し、日付で決定的に1件選ぶ（AI不使用）
export function todayPick(coords: Coord[], states: ItemStates, date = new Date()): Coord | null {
  if (coords.length === 0) return null;
  const season = seasonForDate(date);
  const scored = coords
    .map((c) => ({ c, s: c.total + (c.season === season ? 15 : 0) + ownedCount(c, states) * 5 - remainingYen(c, states) / 10000 }))
    .sort((a, b) => b.s - a.s || a.c.rankOrder - b.c.rankOrder);
  const top = scored.slice(0, Math.min(5, scored.length));
  const dayKey = date.getFullYear() * 372 + (date.getMonth() + 1) * 31 + date.getDate();
  return top[dayKey % top.length].c;
}
export type ShoppingEntry = { item: Coord["items"][number]; coordTitles: string[] };
export function shoppingList(coords: Coord[], states: ItemStates): ShoppingEntry[] {
  const map = new Map<string, ShoppingEntry>();
  for (const c of coords) for (const item of c.items) {
    if (states[item.id] !== "want") continue;
    const e = map.get(item.id);
    if (e) { if (!e.coordTitles.includes(c.title)) e.coordTitles.push(c.title); }
    else map.set(item.id, { item, coordTitles: [c.title] });
  }
  return [...map.values()].sort((a, b) => a.item.category.localeCompare(b.item.category, "ja") || a.item.priceYen - b.item.priceYen);
}
export function shoppingText(entries: ShoppingEntry[]): string {
  const lines = entries.map((e) =>
    `・${e.item.name}${e.item.store ? `（${e.item.store}）` : ""} ¥${e.item.priceYen.toLocaleString()}${e.item.productUrl ? `\n  ${e.item.productUrl}` : ""}`);
  const total = entries.reduce((s, e) => s + e.item.priceYen, 0);
  return ["買い物リスト", ...lines, `合計 ¥${total.toLocaleString()}（税込）`].join("\n");
}
