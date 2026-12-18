// 手持ち服の色認識と代用判定。色解析は photo-recognize の既存ロジックを再利用する（AI不使用）。
import type { Coord, Item, ItemStates, SubstituteStates, WardrobeItem } from "./types";
import { COLOR_NAME_RGB, colorDistance, dominantColors, type Rgb, type Swatch } from "./photo-recognize";

// 色名（カタログ表記・手持ち服の自由表記）→ 代表RGB
const EXTRA_COLOR_RGB: Record<string, Rgb> = {
  "黒": { r: 24, g: 24, b: 26 },
  "白": { r: 246, g: 246, b: 244 },
  "青": { r: 70, g: 110, b: 190 },
  "水色": { r: 150, g: 195, b: 230 },
  "赤": { r: 190, g: 48, b: 48 },
  "ピンク": { r: 238, g: 170, b: 190 },
  "緑": { r: 70, g: 140, b: 80 },
  "黄色": { r: 235, g: 205, b: 80 },
  "紫": { r: 130, g: 100, b: 180 },
  "オレンジ": { r: 230, g: 140, b: 60 },
  "カーキ": { r: 110, g: 112, b: 80 },
  "デニム": { r: 70, g: 95, b: 140 },
  "インディゴ": { r: 45, g: 60, b: 105 },
  "クリーム": { r: 244, g: 236, b: 214 },
  "アイボリー": { r: 242, g: 238, b: 226 },
  "シルバー": { r: 190, g: 192, b: 196 },
  "ゴールド": { r: 198, g: 168, b: 92 },
};

export function hexToRgb(hex?: string): Rgb | null {
  if (!hex) return null;
  const m = hex.trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

// 色名からRGBを引く。完全一致→部分一致の順。見つからなければ null（判定しない）。
export function colorNameToRgb(name?: string): Rgb | null {
  const key = (name ?? "").trim();
  if (!key) return null;
  const table = { ...EXTRA_COLOR_RGB, ...COLOR_NAME_RGB };
  if (table[key]) return table[key];
  const hit = Object.keys(table)
    .filter((k) => key.includes(k) || k.includes(key))
    .sort((a, b) => b.length - a.length)[0];
  return hit ? table[hit] : null;
}

export const wardrobeRgb = (w: WardrobeItem): Rgb | null => hexToRgb(w.colorHex) ?? colorNameToRgb(w.color);
export const itemRgb = (item: Item): Rgb | null => colorNameToRgb(item.color);

// 服1着の写真から主要色を認識する（中央重み付け・背景軽減は dominantColors 側）
export function recognizeGarment(data: Uint8Array | number[], width: number, height: number): Swatch[] {
  return dominantColors(data, width, height, 0, 1, 4);
}

// 代用候補: 同じ種別で色が近い手持ち服。距離がしきい値を超えたら候補にしない。
export const SUBSTITUTE_MAX_DISTANCE = 85;
export function findSubstitute(item: Item, wardrobe: WardrobeItem[]): { wardrobe: WardrobeItem; distance: number } | null {
  const target = itemRgb(item);
  if (!target) return null;
  let best: { wardrobe: WardrobeItem; distance: number } | null = null;
  for (const w of wardrobe) {
    if (w.category !== item.category) continue;
    const rgb = wardrobeRgb(w);
    if (!rgb) continue;
    const d = colorDistance(target, rgb);
    if (d <= SUBSTITUTE_MAX_DISTANCE && (!best || d < best.distance)) best = { wardrobe: w, distance: d };
  }
  return best;
}

// 代用中（切替ON）のアイテムは「あと買う分」から除外する
export function remainingYenWithSubstitutes(coord: Coord, states: ItemStates, substitutes: SubstituteStates): number {
  return coord.items
    .filter((i) => states[i.id] !== "owned" && !substitutes[i.id])
    .reduce((s, i) => s + i.priceYen, 0);
}
export function substitutedCount(coord: Coord, states: ItemStates, substitutes: SubstituteStates): number {
  return coord.items.filter((i) => states[i.id] !== "owned" && substitutes[i.id]).length;
}
