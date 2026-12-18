// 写真の自動認識（色解析）。AIは使わず、アプリ内で画像ピクセルの色だけを解析する。
// 顔認識・人物特定はしない。アイドル名の自動特定もできない（選択式のまま）。
import type { Coord, Item } from "./types";

export type Rgb = { r: number; g: number; b: number };
export type Swatch = { rgb: Rgb; hex: string; label: string; ratio: number };
export type ZoneResult = { category: string; swatch: Swatch; suggestions: Item[] };
export type PhotoRecognition = {
  swatches: Swatch[];
  zones: ZoneResult[]; // トップス / ボトムス / シューズ の推定
  seasonSuggestion: Coord["season"];
  sceneSuggestion: string;
  titleSuggestion: string;
  brightness: number; // 0-1
};

// カタログ商品のカラー名 → 代表RGB（色の近さ判定用）
export const COLOR_NAME_RGB: Record<string, Rgb> = {
  "ブラック": { r: 24, g: 24, b: 26 },
  "ブラック系": { r: 40, g: 38, b: 42 },
  "ホワイト": { r: 246, g: 246, b: 244 },
  "オフホワイト": { r: 238, g: 234, b: 224 },
  "グレー": { r: 138, g: 138, b: 140 },
  "ダークグレー": { r: 72, g: 72, b: 76 },
  "ネイビー": { r: 34, g: 44, b: 74 },
  "ブルー": { r: 86, g: 118, b: 168 },
  "ベージュ": { r: 204, g: 182, b: 150 },
  "ナチュラル": { r: 222, g: 208, b: 182 },
  "ブラウン": { r: 128, g: 88, b: 58 },
  "ダークブラウン": { r: 84, g: 58, b: 40 },
};

const NAMED: { label: string; rgb: Rgb }[] = [
  { label: "黒", rgb: { r: 24, g: 24, b: 26 } },
  { label: "白", rgb: { r: 246, g: 246, b: 244 } },
  { label: "グレー", rgb: { r: 138, g: 138, b: 140 } },
  { label: "ネイビー", rgb: { r: 34, g: 44, b: 74 } },
  { label: "青", rgb: { r: 70, g: 110, b: 190 } },
  { label: "水色", rgb: { r: 150, g: 195, b: 230 } },
  { label: "ベージュ", rgb: { r: 204, g: 182, b: 150 } },
  { label: "ブラウン", rgb: { r: 128, g: 88, b: 58 } },
  { label: "赤", rgb: { r: 190, g: 48, b: 48 } },
  { label: "ピンク", rgb: { r: 238, g: 170, b: 190 } },
  { label: "緑", rgb: { r: 70, g: 140, b: 80 } },
  { label: "黄色", rgb: { r: 235, g: 205, b: 80 } },
  { label: "紫", rgb: { r: 130, g: 100, b: 180 } },
  { label: "オレンジ", rgb: { r: 230, g: 140, b: 60 } },
];

export const rgbToHex = ({ r, g, b }: Rgb) =>
  `#${[r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}`;

// 知覚に近い重み付き距離
export function colorDistance(a: Rgb, b: Rgb): number {
  const rm = (a.r + b.r) / 2;
  const dr = a.r - b.r, dg = a.g - b.g, db = a.b - b.b;
  return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db);
}

export const nearestColorLabel = (rgb: Rgb): string =>
  NAMED.reduce((best, c) => (colorDistance(rgb, c.rgb) < colorDistance(rgb, best.rgb) ? c : best), NAMED[0]).label;

const luminance = ({ r, g, b }: Rgb) => (0.299 * r + 0.587 * g + 0.114 * b) / 255;
const saturation = ({ r, g, b }: Rgb) => {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  return mx === 0 ? 0 : (mx - mn) / mx;
};

// ピクセル配列（RGBA）から主要色を抽出。中央寄りのピクセルを重く見る（背景の影響を減らす）。
const isSkinTone = ({ r, g, b }: Rgb) => r > 95 && g > 40 && b > 20 && r > g && g > b && r - b > 35 && r - b < 130 && Math.max(r, g, b) - Math.min(r, g, b) > 25;

// 画像の端から背景色を推定（背景に引っ張られないため）
function backgroundColor(data: Uint8Array | number[], width: number, height: number): Rgb | null {
  const buckets = new Map<string, { sum: Rgb; n: number }>();
  for (let y = 0; y < height; y += 2) {
    for (const x of [0, 1, width - 2, width - 1]) {
      if (x < 0 || x >= width) continue;
      const i = (y * width + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (r === undefined) continue;
      const key = `${r >> 5}-${g >> 5}-${b >> 5}`;
      const cur = buckets.get(key) ?? { sum: { r: 0, g: 0, b: 0 }, n: 0 };
      cur.sum.r += r; cur.sum.g += g; cur.sum.b += b; cur.n += 1;
      buckets.set(key, cur);
    }
  }
  const top = [...buckets.values()].sort((a, b) => b.n - a.n)[0];
  return top ? { r: top.sum.r / top.n, g: top.sum.g / top.n, b: top.sum.b / top.n } : null;
}

export function dominantColors(data: Uint8Array | number[], width: number, height: number, yFrom = 0, yTo = 1, max = 4): Swatch[] {
  const bg = backgroundColor(data, width, height);
  const buckets = new Map<string, { sum: Rgb; weight: number }>();
  let total = 0;
  const y0 = Math.floor(height * yFrom), y1 = Math.max(y0 + 1, Math.floor(height * yTo));
  for (let y = y0; y < y1; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const a = data[i + 3];
      if (a !== undefined && a < 200) continue;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (r === undefined) continue;
      // 中央（横35-65%）を重く、端を軽く
      const cx = Math.abs(x / width - 0.5);
      let w = cx < 0.18 ? 3 : cx < 0.32 ? 1.5 : 0.5;
      if (bg && colorDistance({ r, g, b }, bg) < 38) w *= 0.12; // 背景色は軽く
      if (isSkinTone({ r, g, b })) w *= 0.25; // 肌は服ではないので軽く
      const key = `${r >> 5}-${g >> 5}-${b >> 5}`;
      const cur = buckets.get(key) ?? { sum: { r: 0, g: 0, b: 0 }, weight: 0 };
      cur.sum.r += r * w; cur.sum.g += g * w; cur.sum.b += b * w; cur.weight += w;
      buckets.set(key, cur);
      total += w;
    }
  }
  if (total === 0) return [];
  const sorted = [...buckets.values()].sort((a, b) => b.weight - a.weight);
  const picked: Swatch[] = [];
  for (const bucket of sorted) {
    const rgb = { r: bucket.sum.r / bucket.weight, g: bucket.sum.g / bucket.weight, b: bucket.sum.b / bucket.weight };
    // 近い色はまとめる
    if (picked.some((p) => colorDistance(p.rgb, rgb) < 42)) continue;
    picked.push({ rgb, hex: rgbToHex(rgb), label: nearestColorLabel(rgb), ratio: bucket.weight / total });
    if (picked.length >= max) break;
  }
  return picked;
}

// カタログから、カテゴリ内で色が近い順に商品を提案
export function suggestItems(catalog: Item[], category: string, rgb: Rgb, max = 3): Item[] {
  return catalog
    .filter((i) => i.category === category)
    .map((i) => ({ i, d: colorDistance(rgb, COLOR_NAME_RGB[i.color] ?? { r: 128, g: 128, b: 128 }) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, max)
    .map((x) => x.i);
}

export function recognizePhoto(data: Uint8Array | number[], width: number, height: number, catalog: Item[]): PhotoRecognition {
  const swatches = dominantColors(data, width, height, 0, 1, 5);
  // 部位ゾーン: 上半身=トップス、下半身=ボトムス、足元=シューズ（全身写真前提の推定）
  const zoneDefs: { category: string; from: number; to: number }[] = [
    { category: "トップス", from: 0.18, to: 0.48 },
    { category: "ボトムス", from: 0.52, to: 0.82 },
    { category: "シューズ", from: 0.85, to: 1 },
  ];
  const zones: ZoneResult[] = [];
  for (const z of zoneDefs) {
    const top = dominantColors(data, width, height, z.from, z.to, 1)[0];
    if (top) zones.push({ category: z.category, swatch: top, suggestions: suggestItems(catalog, z.category, top.rgb, 3) });
  }
  const brightness = swatches.reduce((s, x) => s + luminance(x.rgb) * x.ratio, 0) /
    Math.max(0.0001, swatches.reduce((s, x) => s + x.ratio, 0));
  const darkRatio = swatches.filter((x) => luminance(x.rgb) < 0.25).reduce((s, x) => s + x.ratio, 0);
  const vividRatio = swatches.filter((x) => saturation(x.rgb) > 0.45).reduce((s, x) => s + x.ratio, 0);
  const warmRatio = swatches.filter((x) => x.rgb.r > x.rgb.b + 30).reduce((s, x) => s + x.ratio, 0);

  // 季節候補: 暗い色が多い→冬、明るく鮮やか→夏、それ以外→春秋（候補表示のみ）
  const seasonSuggestion: Coord["season"] = darkRatio > 0.45 ? "冬" : brightness > 0.62 && vividRatio > 0.15 ? "夏" : "春秋";
  // シーン候補: モノクロ寄り→きれいめ、暖色で明るい→カフェ、鮮やか→ライブ、それ以外→友達と遊び
  const sceneSuggestion = vividRatio > 0.3 ? "ライブ" : warmRatio > 0.35 && brightness > 0.5 ? "カフェ" : darkRatio > 0.5 ? "きれいめ" : "友達と遊び";
  const topLabel = zones[0]?.swatch.label ?? swatches[0]?.label ?? "";
  const bottomLabel = zones[1]?.swatch.label ?? "";
  const titleSuggestion = topLabel && bottomLabel && topLabel !== bottomLabel
    ? `${topLabel}トップス×${bottomLabel}ボトムス`
    : topLabel ? `${topLabel}コーデ` : "";
  return { swatches, zones, seasonSuggestion, sceneSuggestion, titleSuggestion, brightness };
}

// base64 → バイト列（atob がない環境向けフォールバック付き）
export function base64ToBytes(base64: string): Uint8Array {
  const clean = base64.replace(/^data:[^,]+,/, "");
  if (typeof atob === "function") {
    const bin = atob(clean);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const out: number[] = [];
  let buf = 0, bits = 0;
  for (const ch of clean.replace(/=+$/, "")) {
    const v = chars.indexOf(ch);
    if (v < 0) continue;
    buf = (buf << 6) | v; bits += 6;
    if (bits >= 8) { bits -= 8; out.push((buf >> bits) & 0xff); }
  }
  return new Uint8Array(out);
}
