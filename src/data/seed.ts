import type { Coord, Idol } from "../lib/types";

// サンプル5人・20コーデ（ランキング順）。既存Spaceのカタログを正とし、
// アイテム・価格・直リンク・出典URLは移植時にJSONシードへ追加し、
// 写真と商品画像の色・明度を再点検してから公開する。

export const SAMPLE_IDOLS: Idol[] = [
  { id: "sungchan", name: "ソンチャン", groupName: "RIIZE", photoStatus: "idle", isSample: true },
  { id: "wonbin", name: "ウォンビン", groupName: "RIIZE", photoStatus: "idle", isSample: true },
  { id: "yeonjun", name: "ヨンジュン", groupName: "TXT", photoStatus: "idle", isSample: true },
  { id: "jaemin", name: "ジェミン", groupName: "NCT", photoStatus: "idle", isSample: true },
  { id: "jiwoo", name: "ジウ", groupName: "Hearts2Hearts", photoStatus: "idle", isSample: true },
];

const c = (
  rankOrder: number,
  idolId: string,
  title: string,
  total: number,
  season: Coord["season"],
  scene: string,
  sourceKind: string,
): Coord => ({
  id: `coord-${rankOrder}`,
  idolId,
  title,
  rankOrder,
  season,
  scene,
  sourceKind,
  // 内訳は合計から按分した暫定値。既存カタログ移植時に確定値へ差し替える。
  scoreFit: Math.round(total * 0.4),
  scoreCospa: Math.round(total * 0.3),
  scoreMawashi: total - Math.round(total * 0.4) - Math.round(total * 0.3),
  total,
  // 商品・写真・出典URLは色チェックを通したカタログ移植で入れる。捏造しない。
  items: [],
});

export const SAMPLE_COORDS: Coord[] = [
  c(1, "sungchan", "グレースウェット×黒の極太ワイドパンツ", 91, "春秋", "通学", "空港"),
  c(2, "yeonjun", "白ロンT（インスタライブ）", 90, "春秋", "通学", "インスタライブ"),
  c(3, "wonbin", "黒ノースリーブ×黒パンツ（公式ストーリー）", 89, "夏", "友達と遊び", "公式投稿"),
  c(4, "jaemin", "ベージュブルゾン×白T×ジーンズ", 89, "春秋", "友達と遊び", "空港"),
  c(5, "jaemin", "白シャツ×ネイビーワイドパンツ", 89, "春秋", "デート", "空港"),
  c(6, "jaemin", "黒トップス（誕生日インスタライブ）", 89, "夏", "友達と遊び", "インスタライブ"),
  c(7, "wonbin", "黒ニット×逆キャップ", 88, "春秋", "きれいめ", "公式投稿"),
  c(8, "jiwoo", "黒ジップパーカ×黒トップス", 88, "春秋", "ライブ", "空港"),
  c(9, "wonbin", "ベージュジャケット×ブラウンビーニー", 87, "冬", "デート", "空港"),
  c(10, "jiwoo", "ブラウンケーブルニット×黒パンツ×キャップ", 87, "春秋", "通学", "空港"),
  c(11, "sungchan", "スタジャン風黒ブルゾン×白T", 86, "春秋", "友達と遊び", "公式投稿"),
  c(12, "sungchan", "黒グラフィックT×黒ワイドジーンズ", 86, "夏", "ライブ", "本人投稿"),
  c(13, "sungchan", "黒ロングコート×ワイドパンツ", 85, "冬", "きれいめ", "空港"),
  c(14, "yeonjun", "黒トラックジャケット×淡色カーゴ", 85, "春秋", "ライブ", "空港"),
  c(15, "wonbin", "黒ショートジップ×ダメージジーンズ", 83, "春秋", "ライブ", "空港"),
  c(16, "jiwoo", "フェアアイル柄ニット", 83, "冬", "デート", "公式投稿"),
  c(17, "jiwoo", "白T×ダメージジーンズ×白キャップ", 83, "夏", "友達と遊び", "SNS掲載"),
  c(18, "yeonjun", "白タンク×グレーバギージーンズ", 82, "夏", "友達と遊び", "公式投稿"),
  c(19, "jaemin", "ブラウンジャケット×ブルージーンズ", 82, "冬", "通学", "空港"),
  c(20, "yeonjun", "黒コート×ジップニット×白シャツ", 81, "冬", "きれいめ", "空港"),
];
