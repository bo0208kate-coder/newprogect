import { CATALOG_ITEMS } from "../data/seed";
import type { Coord, Idol, Item, TargetGender, UserSettings } from "./types";

// アイドル選択時のコーデ自動追加。
// AIは呼ばず、アプリ内の実カタログ商品（価格・直リンク・画像確認済み33商品）と
// 季節×シーンの型を組み合わせて生成する。
// 本人の私服写真との色照合はできていないため「再現」とは言わず、
// すべて「おすすめコーデ（アレンジ提案）」として明記する。出典・価格・リンクの捏造はしない。

type Template = {
  key: string; season: Coord["season"]; scene: string; title: string;
  slots: string[][]; // 各スロットの候補商品id（アイドルごとに決定的に選び分ける）
  note: string;
};

const TEMPLATES: Template[] = [
  { key: "school-sweat", season: "春秋", scene: "通学", title: "スウェット／ニット×黒ワイドパンツ",
    slots: [["sweat-smooth-gray", "knit-black"], ["baggy-slacks-black", "wide-slacks-black"], ["sneaker-white", "sneaker-black"], ["tote-black", "crossbody-black"]],
    note: "中間グレーのトップスに黒の極太ワイドで明度差をつける定番。裾はスニーカーに少しためるとバランスが取りやすい。" },
  { key: "date-shirt", season: "春秋", scene: "デート", title: "白シャツ×ネイビーワイドパンツ",
    slots: [["white-shirt"], ["navy-slacks", "baggy-slacks-black"], ["sneaker-white"], ["shoulder-brown", "tote-black"]],
    note: "白シャツはタックインして腰位置を上げると脚長に見える。バッグは茶系で柔らかさを足す。" },
  { key: "winter-coat", season: "冬", scene: "きれいめ", title: "コート／ジャケット×ニット",
    slots: [["coat-black", "brown-jacket"], ["knit-black", "fairisle-knit"], ["wide-slacks-black", "slim-black-pants"], ["sneaker-black", "sneaker-white"]],
    note: "黒基調でまとめる冬のきれいめ。コート丈は膝下あたりを選ぶと身長バランスが崩れにくい。" },
  { key: "summer-tee", season: "夏", scene: "友達と遊び", title: "Tシャツ×ワイドジーンズ×キャップ",
    slots: [["white-tee", "graphic-tee-black"], ["blue-jeans-wide", "ripped-jeans"], ["sneaker-white"], ["cap-white", "cap-black"]],
    note: "白×デニムの爽やか配色。Tシャツは少し大きめを選ぶと肩が落ちて今っぽいシルエットになる。" },
  { key: "live-hoodie", season: "春秋", scene: "ライブ", title: "黒ジップトップス×黒トップス",
    slots: [["zip-hoodie-black", "track-jacket-black"], ["black-tee"], ["slim-black-pants", "black-wide-jeans"], ["sneaker-black"], ["crossbody-black"]],
    note: "全身黒でまとめるライブ向け。パーカは半開けにしてインナーを見せると単調にならない。" },
  { key: "cafe-knit", season: "冬", scene: "カフェ", title: "ニット×ジーンズ",
    slots: [["cable-knit-brown", "fairisle-knit"], ["baggy-jeans-gray", "blue-jeans-wide"], ["sneaker-white", "sneaker-black"], ["beanie-brown", "cap-black"]],
    note: "茶ニットにグレーのボトムスで柔らかい配色。帽子は浅めにかぶると重く見えない。" },
  { key: "oshi-graphic", season: "夏", scene: "推し活イベント", title: "黒T×淡色カーゴ",
    slots: [["graphic-tee-black", "black-tee"], ["cargo-offwhite", "baggy-jeans-gray"], ["sneaker-white"], ["cap-black", "cap-white"]],
    note: "上黒・下淡色の逆転配色。カーゴは裾をためてボリュームを出すとバランスが良い。" },
  { key: "photo-blouson", season: "春秋", scene: "写真撮影", title: "ブルゾン×白T×ジーンズ",
    slots: [["blouson-natural", "beige-jacket", "zip-blouson-black"], ["white-tee"], ["ripped-jeans", "blue-jeans-wide"], ["sneaker-white", "sneaker-black"]],
    note: "淡色アウターに白Tとデニムの王道。写真では顔まわりが明るく写りやすい配色。" },
];

function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export type AutoCoordResult = { coords: Coord[]; femaleItemShortage: boolean };

export function generateAutoCoords(idol: Idol, settings: UserSettings, existing: Coord[]): AutoCoordResult {
  // 女性アイドルは女性向け、男性アイドルは男性向けで生成。性別不明は設定に合わせる（厳密分離で消えないように）
  const target: TargetGender = idol.gender === "female" || idol.gender === "male" ? idol.gender : settings.gender === "female" || settings.gender === "male" ? settings.gender : "unisex";
  // カタログに女性向け商品があるか（現状は全てユニセックス）
  const femaleItems = CATALOG_ITEMS.filter((i) => i.targetGender === "female");
  const femaleItemShortage = target === "female" && femaleItems.length === 0;
  const byId = new Map(CATALOG_ITEMS.map((i) => [i.id, i]));
  const seed = hashCode(`${idol.groupName}:${idol.name}`);
  // 女性アイドルは柔らかい配色の型を優先、男性は定番順。回転でアイドルごとに選び分ける。
  const order = target === "female"
    ? ["date-shirt", "cafe-knit", "summer-tee", "photo-blouson", "school-sweat", "oshi-graphic", "winter-coat", "live-hoodie"]
    : TEMPLATES.map((t) => t.key);
  const ordered = order.map((k) => TEMPLATES.find((t) => t.key === k)!).filter(Boolean);
  // 優先順を保ちつつ、アイドルごとに外れる2型を変える
  const drop = new Set([seed % ordered.length, (seed >> 4) % ordered.length]);
  const picked = ordered.filter((_, i) => !drop.has(i)).slice(0, 6);
  while (picked.length < 6) picked.push(ordered[picked.length]);
  const existingKeys = new Set(existing.map((c) => c.autoKey ?? c.id));
  const coords: Coord[] = [];
  picked.forEach((t, idx) => {
    const autoKey = `auto:${idol.id}:${t.key}`;
    if (existingKeys.has(autoKey)) return; // 重複生成を避ける
    const items: Item[] = t.slots
      .map((slot, si) => byId.get(slot[((seed >> ((idx * 2 + si) % 24)) + idx + si) % slot.length]))
      .filter((i): i is Item => !!i)
      .map((i) => ({ ...i, isArrange: true }));
    if (items.length < 2) return;
    const totalYen = items.reduce((s, i) => s + i.priceYen, 0);
    const scoreCospa = Math.max(18, Math.min(29, Math.round(30 - totalYen / 1500)));
    coords.push({
      id: `auto-${idol.id}-${t.key}`,
      idolId: idol.id,
      title: `おすすめ：${t.title}`,
      rankOrder: 900 + idx,
      season: t.season,
      scene: t.scene,
      sourceKind: "おすすめコーデ（アレンジ提案）",
      note: `${t.note} ※${idol.name}本人の私服写真の再現ではなく、カタログの実商品で組んだアレンジ提案です。価格・リンクは各商品ページで確認できます。${femaleItemShortage ? "女性向け商品がカタログに不足しているため、ユニセックス商品で組んでいます。" : ""}身長${settings.heightCm}cm向けのおすすめサイズは商品ごとに表示しています。`,
      scoreFit: 34, scoreCospa, scoreMawashi: 27,
      total: 34 + scoreCospa + 27,
      items,
      isUser: true,
      isAuto: true,
      autoKey,
      createdAt: Date.now(),
      targetGender: target,
    });
  });
  return { coords, femaleItemShortage };
}

// ---- アプリ内自動更新 ----
// 毎週月曜日の一斉更新で、登録アイドルごとに
// 今の季節の未生成の型（なければ別組み合わせのバリエーション）から
// 新しいおすすめコーデを1件ずつ追加する。AIは呼ばない。
// 本人の新しい私服写真の取得ではなく、カタログ実商品のアレンジ提案。
import { seasonForDate } from "./coords";
import type { UpdateInfo } from "./types";

// 毎週月曜日がシステム一斉更新日。全ユーザーが同じ月曜基準。
// 月曜以降に初めてアプリを開いた時に全員分を更新し、同じ週は二重更新しない。
export function mondayStart(now = Date.now()): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  const diff = (d.getDay() + 6) % 7; // 月曜=0
  d.setDate(d.getDate() - diff);
  return d.getTime();
}
export function weekKey(now = Date.now()): string {
  const d = new Date(mondayStart(now));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function updateDue(info: Pick<UpdateInfo, "lastUpdatedAt" | "lastUpdatedWeek">, now = Date.now()): boolean {
  const doneWeek = info.lastUpdatedWeek ?? (info.lastUpdatedAt ? weekKey(info.lastUpdatedAt) : "");
  return doneWeek !== weekKey(now);
}

export function generateUpdateCoords(idols: Idol[], settings: UserSettings, existing: Coord[], now = Date.now()): Coord[] {
  const season = seasonForDate(new Date(now));
  const byId = new Map(CATALOG_ITEMS.map((i) => [i.id, i]));
  const existingKeys = new Set(existing.map((c) => c.autoKey ?? c.id));
  const out: Coord[] = [];
  for (const idol of idols) {
    const target: TargetGender = idol.gender === "female" || idol.gender === "male" ? idol.gender
      : settings.gender === "female" || settings.gender === "male" ? settings.gender : "unisex";
    const seed = hashCode(`${idol.groupName}:${idol.name}`);
    // 今の季節の型を優先し、未生成の型から選ぶ。全て生成済みならバリエーション番号を増やす。
    const ordered = [...TEMPLATES].sort((a, b) =>
      (b.season === season ? 1 : 0) - (a.season === season ? 1 : 0) || hashCode(a.key + seed) - hashCode(b.key + seed));
    let picked: { t: Template; variant: number; autoKey: string } | null = null;
    for (let variant = 0; variant < 20 && !picked; variant++) {
      for (const t of ordered) {
        const autoKey = variant === 0 ? `auto:${idol.id}:${t.key}` : `auto:${idol.id}:${t.key}:v${variant}`;
        if (!existingKeys.has(autoKey)) { picked = { t, variant, autoKey }; break; }
      }
    }
    if (!picked) continue;
    const { t, variant, autoKey } = picked;
    const items: Item[] = t.slots
      .map((slot, si) => byId.get(slot[(seed + variant * 3 + si * 2) % slot.length]))
      .filter((i): i is Item => !!i)
      .map((i) => ({ ...i, isArrange: true }));
    if (items.length < 2) continue;
    const totalYen = items.reduce((s, i) => s + i.priceYen, 0);
    const scoreCospa = Math.max(18, Math.min(29, Math.round(30 - totalYen / 1500)));
    existingKeys.add(autoKey);
    out.push({
      id: `auto-${idol.id}-${t.key}${variant ? `-v${variant}` : ""}`,
      idolId: idol.id,
      title: `新着おすすめ：${t.title}`,
      rankOrder: 850,
      season: t.season,
      scene: t.scene,
      sourceKind: "おすすめコーデ（アレンジ提案・自動更新）",
      note: `${t.note} ※自動更新で追加されたコーデです。${idol.name}本人の新しい私服写真の取得・再現ではなく、カタログの実商品で組んだアレンジ提案です。価格・リンクは各商品ページで確認できます。身長${settings.heightCm}cm向けのおすすめサイズは商品ごとに表示しています。`,
      scoreFit: 34, scoreCospa, scoreMawashi: 27,
      total: 34 + scoreCospa + 27,
      items,
      isUser: true,
      isAuto: true,
      autoKey,
      createdAt: now,
      targetGender: target,
      addedByUpdate: true,
    });
  }
  return out;
}
export function isNewCoord(c: Coord, now = Date.now()): boolean {
  return !!c.addedByUpdate && !!c.createdAt && now - c.createdAt < 14 * 86400000;
}

// 次回更新日は次の月曜日。今週分が未更新なら今週の月曜日（開いた時点で更新される）。
export function nextUpdateAt(info: Pick<UpdateInfo, "lastUpdatedAt" | "lastUpdatedWeek">, now = Date.now()): number {
  const monday = mondayStart(now);
  return updateDue(info, now) ? monday : monday + 7 * 86400000;
}
export function formatDate(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}（月）`;
}
export function formatDateTime(ts: number): string {
  if (!ts) return "まだ更新していません";
  const d = new Date(ts);
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
