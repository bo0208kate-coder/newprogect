import type { Coord, Idol, ItemStates } from "./types";
export type CoordFilters = {
  query: string; idolId: string; season: string; scene: string; category: string;
};
export const EMPTY_FILTERS: CoordFilters = { query: "", idolId: "all", season: "all", scene: "all", category: "all" };
export function ownedCount(coord: Coord, states: ItemStates): number {
  return coord.items.filter((i) => states[i.id] === "owned").length;
}
export function remainingYen(coord: Coord, states: ItemStates): number {
  return coord.items.filter((i) => states[i.id] !== "owned").reduce((s, i) => s + i.priceYen, 0);
}
export function totalYen(coord: Coord): number {
  return coord.items.reduce((s, i) => s + i.priceYen, 0);
}
export function filterCoords(coords: Coord[], idols: Idol[], f: CoordFilters): Coord[] {
  const q = f.query.trim().toLowerCase();
  return coords.filter((c) => {
    if (f.idolId !== "all" && c.idolId !== f.idolId) return false;
    if (f.season !== "all" && c.season !== f.season) return false;
    if (f.scene !== "all" && c.scene !== f.scene) return false;
    if (f.category !== "all" && !c.items.some((i) => i.category === f.category)) return false;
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
