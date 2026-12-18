import type { Coord, Idol, Item } from "../lib/types";

// サンプル5人・20コーデ（ランキング順）。既存Space「K-POP私服コーデ帳 App Store版」
// (slug: k-popsi-fu-kodezhang-app-storeban) の色・明度点検済みカタログを移植した正データ。
// 採点内訳は身長映え/40・コスパ/30・着回し/30の確定値。価格は税込、
// 価格確認日は原則2026-12-15、1位の2商品のみ2026-12-18。
// コーデ写真・商品画像は既存Spaceでは外部URLを持たず同梱JPEG参照のみのため、
// photoUrl / imageUrl は未設定（捏造しない）。同梱asset keyは各行コメントに保持し、
// 画像ファイル移送時に require へ差し替える。アレンジ提案はメモ明記の5件を isArrange=true。
// 既存カタログ35商品中、どのコーデにも未使用の2商品（blazer-black / stripe-shirt-blue）は
// コーデ紐付けがないため未移植。

export const SAMPLE_IDOLS: Idol[] = [
  { id: "sungchan", name: "ソンチャン", groupName: "RIIZE", photoStatus: "idle", isSample: true },
  { id: "wonbin", name: "ウォンビン", groupName: "RIIZE", photoStatus: "idle", isSample: true },
  { id: "yeonjun", name: "ヨンジュン", groupName: "TXT", photoStatus: "idle", isSample: true },
  { id: "jaemin", name: "ジェミン", groupName: "NCT", photoStatus: "idle", isSample: true },
  { id: "jiwoo", name: "ジウ", groupName: "Hearts2Hearts", photoStatus: "idle", isSample: true },
];

// 商品カタログ（33商品）。id は既存Spaceの同梱asset key（items/<id>.jpg）。
const CATALOG: Record<string, Item> = {
  "sweat-smooth-gray": { id: "sweat-smooth-gray", name: "スムーススウェットプルオーバー", store: "GU", category: "トップス", color: "グレー", priceYen: 1990, priceCheckedOn: "2026-12-18", productUrl: "https://www.gu-global.com/jp/ja/products/E359221-000/00?colorDisplayCode=07", baseSize173: "L" },
  "baggy-slacks-black": { id: "baggy-slacks-black", name: "スーパーバギースラックス", store: "GU", category: "ボトムス", color: "ブラック", priceYen: 2990, priceCheckedOn: "2026-12-18", productUrl: "https://www.gu-global.com/jp/ja/products/E362250-000/00?colorDisplayCode=09", baseSize173: "M" },
  "sneaker-white": { id: "sneaker-white", name: "フェイクレザースニーカー", store: "GU", category: "シューズ", color: "オフホワイト", priceYen: 2990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E362284-000/00?colorDisplayCode=01", baseSize173: "普段のサイズ" },
  "tote-black": { id: "tote-black", name: "2WAYトートバッグ ENGINEERED GARMENTS", store: "GU", category: "小物", color: "ブラック", priceYen: 1490, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E361185-000/00?colorDisplayCode=09", baseSize173: "ONE SIZE" },
  "white-tee": { id: "white-tee", name: "コットンクルーネックT", store: "GU", category: "トップス", color: "ホワイト", priceYen: 990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E359077-000/00?colorDisplayCode=00", baseSize173: "L" },
  "blue-jeans-wide": { id: "blue-jeans-wide", name: "スーパーワイドジーンズ", store: "GU", category: "ボトムス", color: "ブルー", priceYen: 2990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E360392-000/00?colorDisplayCode=65", baseSize173: "M" },
  "black-tee": { id: "black-tee", name: "コットンクルーネックT", store: "GU", category: "トップス", color: "ブラック", priceYen: 990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E359077-000/00?colorDisplayCode=09", baseSize173: "L" },
  "slim-black-pants": { id: "slim-black-pants", name: "スリムジーンズ", store: "GU", category: "ボトムス", color: "ブラック", priceYen: 2990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E361353-000/00?colorDisplayCode=09", baseSize173: "M" },
  "sneaker-black": { id: "sneaker-black", name: "フェイクレザースニーカー", store: "GU", category: "シューズ", color: "ブラック", priceYen: 2990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E362284-000/00?colorDisplayCode=09", baseSize173: "普段のサイズ" },
  "blouson-natural": { id: "blouson-natural", name: "コットンボクシージップアップブルゾン", store: "GU", category: "アウター", color: "ナチュラル", priceYen: 3990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E362276-000/00?colorDisplayCode=30", baseSize173: "L" },
  "white-shirt": { id: "white-shirt", name: "イージーケアブロードシャツ(レギュラーフィット)", store: "GU", category: "トップス", color: "ホワイト", priceYen: 2990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E360697-000/00?colorDisplayCode=00", baseSize173: "L" },
  "navy-slacks": { id: "navy-slacks", name: "スーパーバギースラックス(ストライプ)", store: "GU", category: "ボトムス", color: "ネイビー", priceYen: 2990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E363239-000/00?colorDisplayCode=69", baseSize173: "M" },
  "shoulder-brown": { id: "shoulder-brown", name: "コーテッドコットンショルダーバッグ", store: "UNIQLO", category: "小物", color: "ダークブラウン", priceYen: 2990, priceCheckedOn: "2026-12-15", productUrl: "https://www.uniqlo.com/jp/ja/products/E488141-000/00?colorDisplayCode=39", baseSize173: "ONE SIZE" },
  "wide-slacks-black": { id: "wide-slacks-black", name: "ワイドストレートスラックス", store: "GU", category: "ボトムス", color: "ブラック", priceYen: 1990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E360400-000/00?colorDisplayCode=09", baseSize173: "M" },
  "knit-black": { id: "knit-black", name: "ファインゲージニットクルーネックセーター", store: "GU", category: "トップス", color: "ブラック", priceYen: 990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E360409-000/00?colorDisplayCode=09", baseSize173: "L" },
  "cap-black": { id: "cap-black", name: "UVカットツイルキャップ Factory Records 1", store: "GU", category: "小物", color: "ブラック", priceYen: 390, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E361292-001/00?colorDisplayCode=09", baseSize173: "ONE SIZE" },
  "crossbody-black": { id: "crossbody-black", name: "ラウンドミニショルダーバッグ", store: "UNIQLO", category: "小物", color: "ブラック", priceYen: 1500, priceCheckedOn: "2026-12-15", productUrl: "https://www.uniqlo.com/jp/ja/products/E492111-000/00?colorDisplayCode=09", baseSize173: "ONE SIZE" },
  "zip-hoodie-black": { id: "zip-hoodie-black", name: "スムーススウェットフルジップパーカ", store: "GU", category: "トップス", color: "ブラック", priceYen: 3990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E360456-000/00?colorDisplayCode=09", baseSize173: "L" },
  "beige-jacket": { id: "beige-jacket", name: "カバーオール", store: "UNIQLO", category: "アウター", color: "ベージュ", priceYen: 2990, priceCheckedOn: "2026-12-15", productUrl: "https://www.uniqlo.com/jp/ja/products/E487688-000/00?colorDisplayCode=31", baseSize173: "L" },
  "beanie-brown": { id: "beanie-brown", name: "リブビーニー", store: "GU", category: "小物", color: "ブラウン", priceYen: 990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E357282-000/00?colorDisplayCode=36", baseSize173: "ONE SIZE" },
  "cable-knit-brown": { id: "cable-knit-brown", name: "ローゲージケーブルセーター", store: "UNIQLO", category: "トップス", color: "ダークブラウン", priceYen: 1990, priceCheckedOn: "2026-12-15", productUrl: "https://www.uniqlo.com/jp/ja/products/E487943-000/00?colorDisplayCode=39", baseSize173: "L" },
  "zip-blouson-black": { id: "zip-blouson-black", name: "コットンボクシージップアップブルゾン", store: "GU", category: "アウター", color: "ブラック", priceYen: 3990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E362276-000/00?colorDisplayCode=09", baseSize173: "L" },
  "black-wide-jeans": { id: "black-wide-jeans", name: "バギージーンズ", store: "UNIQLO", category: "ボトムス", color: "ブラック", priceYen: 3990, priceCheckedOn: "2026-12-15", productUrl: "https://www.uniqlo.com/jp/ja/products/E482868-000/00?colorDisplayCode=09", baseSize173: "30" },
  "graphic-tee-black": { id: "graphic-tee-black", name: "ボクシーグラフィックT Factory Records", store: "GU", category: "トップス", color: "ブラック", priceYen: 990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E359798-000/00?colorDisplayCode=09", baseSize173: "L" },
  "coat-black": { id: "coat-black", name: "コージーメルトンバルマカーンコート", store: "GU", category: "アウター", color: "ブラック", priceYen: 5990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E360538-000/00?colorDisplayCode=09", baseSize173: "L" },
  "track-jacket-black": { id: "track-jacket-black", name: "スムーススウェットジップアップブルゾン", store: "GU", category: "アウター", color: "ブラック", priceYen: 3990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E363006-000/00?colorDisplayCode=09", baseSize173: "L" },
  "cargo-offwhite": { id: "cargo-offwhite", name: "ワイドカーゴパンツ", store: "GU", category: "ボトムス", color: "オフホワイト", priceYen: 3990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E360420-000/00?colorDisplayCode=01", baseSize173: "M" },
  "ripped-jeans": { id: "ripped-jeans", name: "ストレートジーンズ/ダメージ", store: "UNIQLO", category: "ボトムス", color: "ブルー", priceYen: 4990, priceCheckedOn: "2026-12-15", productUrl: "https://www.uniqlo.com/jp/ja/products/E489367-000/00?colorDisplayCode=65", baseSize173: "30" },
  "fairisle-knit": { id: "fairisle-knit", name: "ラムフェアアイルクルーネックセーター", store: "UNIQLO", category: "トップス", color: "ブラック系", priceYen: 1990, priceCheckedOn: "2026-12-15", productUrl: "https://www.uniqlo.com/jp/ja/products/E486087-000/00?colorDisplayCode=09", baseSize173: "L" },
  "cap-white": { id: "cap-white", name: "UVカットツイルキャップ Factory Records 1", store: "GU", category: "小物", color: "ホワイト", priceYen: 390, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E361292-003/00?colorDisplayCode=00", baseSize173: "ONE SIZE" },
  "tank-white": { id: "tank-white", name: "コットンカラーリブタンクトップ", store: "GU", category: "トップス", color: "ホワイト", priceYen: 490, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E356539-000/00?colorDisplayCode=00", baseSize173: "L" },
  "baggy-jeans-gray": { id: "baggy-jeans-gray", name: "バギージーンズ", store: "UNIQLO", category: "ボトムス", color: "ダークグレー", priceYen: 3990, priceCheckedOn: "2026-12-15", productUrl: "https://www.uniqlo.com/jp/ja/products/E482868-000/00?colorDisplayCode=08", baseSize173: "30" },
  "brown-jacket": { id: "brown-jacket", name: "フェイクレザージップブルゾン", store: "GU", category: "アウター", color: "ブラウン", priceYen: 5990, priceCheckedOn: "2026-12-15", productUrl: "https://www.gu-global.com/jp/ja/products/E360543-000/00?colorDisplayCode=37", baseSize173: "L" },
};

const it = (key: string, isArrange = false): Item => ({ ...CATALOG[key], isArrange });

export const SAMPLE_COORDS: Coord[] = [
  // 写真asset: coords/sungchan-2.jpg（外部URLなし）
  { id: "coord-1", idolId: "sungchan", title: "グレースウェット×黒の極太ワイドパンツ", rankOrder: 1, season: "春秋", scene: "通学", sourceKind: "空港", sourceUrl: "https://blog.kpopping.com/kpics/260113-riize-sungchan-at-hndgmp-airport", note: "上は中間グレー、下は黒〜チャコールの極太ワイドで明度差をつけるのが173cm映え。パンツは裾をスニーカーに少しためる。靴は写真のベージュ×黒スニーカーをオフホワイトで代用（アレンジ提案）。", scoreFit: 37, scoreCospa: 26, scoreMawashi: 28, total: 91, items: [it("sweat-smooth-gray"), it("baggy-slacks-black"), it("sneaker-white", true), it("tote-black")] },
  // 写真asset: coords/yeonjun-3.jpg（外部URLなし）
  { id: "coord-2", idolId: "yeonjun", title: "白ロンT（インスタライブ）", rankOrder: 2, season: "春秋", scene: "通学", sourceKind: "インスタライブ", sourceUrl: "https://txtzip.tistory.com/m/88", note: "インスタライブで着ていた白の長袖トップス。下半身は映っていないのでワイドジーンズで再現提案。白TはLでゆるく。", scoreFit: 35, scoreCospa: 27, scoreMawashi: 28, total: 90, items: [it("white-tee"), it("blue-jeans-wide"), it("sneaker-white")] },
  // 写真asset: coords/wonbin-4.jpg（外部URLなし）
  { id: "coord-3", idolId: "wonbin", title: "黒ノースリーブ×黒パンツ（公式ストーリー）", rankOrder: 3, season: "夏", scene: "友達と遊び", sourceKind: "公式投稿（ストーリー）", sourceUrl: "https://www.pannchoa.com/2023/09/enter-talk-riize-wonbins-zoomed-in-face.html", note: "話題になった公式ストーリーの黒ノースリーブ。下半身は映っていないので黒パンツで再現提案。黒Tでも代用OK。", scoreFit: 34, scoreCospa: 27, scoreMawashi: 28, total: 89, items: [it("black-tee"), it("slim-black-pants"), it("sneaker-black")] },
  // 写真asset: coords/jaemin-2.jpg（外部URLなし）
  { id: "coord-4", idolId: "jaemin", title: "ベージュブルゾン×白T×ジーンズ", rankOrder: 4, season: "春秋", scene: "友達と遊び", sourceKind: "空港", sourceUrl: "http://www2.osen.co.kr/article/G1112341934", note: "本物は赤ライン入りスタジャン。再現はナチュラルブルゾンで爽やかに。", scoreFit: 36, scoreCospa: 25, scoreMawashi: 28, total: 89, items: [it("blouson-natural"), it("white-tee"), it("blue-jeans-wide"), it("sneaker-white")] },
  // 写真asset: coords/jaemin-3.jpg（外部URLなし）
  { id: "coord-5", idolId: "jaemin", title: "白シャツ×ネイビーワイドパンツ", rankOrder: 5, season: "春秋", scene: "デート", sourceKind: "空港", sourceUrl: "https://www5.osen.co.kr/article/G1112836096", note: "シャツはタックインで腰位置を上げるのが173cmの正解。", scoreFit: 38, scoreCospa: 24, scoreMawashi: 27, total: 89, items: [it("white-shirt"), it("navy-slacks"), it("sneaker-white"), it("shoulder-brown")] },
  // 写真asset: coords/jaemin-4.jpg（外部URLなし）
  { id: "coord-6", idolId: "jaemin", title: "黒トップス（誕生日インスタライブ）", rankOrder: 6, season: "夏", scene: "友達と遊び", sourceKind: "インスタライブ", sourceUrl: "https://ameblo.jp/poplife-mini/entry-12863556204.html", note: "誕生日インスタライブの黒トップス。下半身は映っていないので黒ワイドパンツで再現提案。", scoreFit: 35, scoreCospa: 26, scoreMawashi: 28, total: 89, items: [it("black-tee"), it("wide-slacks-black"), it("sneaker-white")] },
  // 写真asset: coords/wonbin-3.jpg（外部URLなし）
  { id: "coord-7", idolId: "wonbin", title: "黒ニット×逆キャップ", rankOrder: 7, season: "春秋", scene: "きれいめ", sourceKind: "公式投稿", sourceUrl: "https://kpopping.com/kpics/240511-RIIZE-Instagram-update-WONBIN", note: "本物はダメージ入りニット。再現は無地ニット＋キャップ後ろかぶりで。", scoreFit: 35, scoreCospa: 27, scoreMawashi: 26, total: 88, items: [it("knit-black"), it("cap-black"), it("crossbody-black"), it("slim-black-pants")] },
  // 写真asset: coords/jiwoo-3.jpg（外部URLなし）
  { id: "coord-8", idolId: "jiwoo", title: "黒ジップパーカ×黒トップス", rankOrder: 8, season: "春秋", scene: "ライブ", sourceKind: "空港", sourceUrl: "https://kpopping.com/kpics/260407-jiwoo-at-gmp-and-hnd-airports", note: "全身黒にシルバー小物。パーカは半開けでインナーを見せる。", scoreFit: 36, scoreCospa: 24, scoreMawashi: 28, total: 88, items: [it("zip-hoodie-black"), it("black-tee"), it("slim-black-pants")] },
  // 写真asset: coords/wonbin-1.jpg（外部URLなし）
  { id: "coord-9", idolId: "wonbin", title: "ベージュジャケット×ブラウンビーニー", rankOrder: 9, season: "冬", scene: "デート", sourceKind: "空港", sourceUrl: "https://kpopping.com/kpics/231013-RIIZE-Wonbin-at-Gimpo-International-Airport", note: "淡色アウター＋濃色小物。ビーニーは浅めにかぶると173cmでも重心が下がらない。", scoreFit: 36, scoreCospa: 26, scoreMawashi: 25, total: 87, items: [it("beige-jacket"), it("beanie-brown"), it("black-tee"), it("blue-jeans-wide")] },
  // 写真asset: coords/jiwoo-2.jpg（外部URLなし）
  { id: "coord-10", idolId: "jiwoo", title: "ブラウンケーブルニット×黒パンツ×キャップ", rankOrder: 10, season: "春秋", scene: "通学", sourceKind: "空港", sourceUrl: "https://www.fashionchingu.com/c/kpop-fashion/", note: "茶ニット＋黒キャップのユニセックス定番。ニットは写真より明るめのダークブラウンで代用（アレンジ提案）。ニット丈は腰で止める。", scoreFit: 35, scoreCospa: 26, scoreMawashi: 26, total: 87, items: [it("cable-knit-brown", true), it("slim-black-pants"), it("cap-black")] },
  // 写真asset: coords/sungchan-3.jpg（外部URLなし）
  { id: "coord-11", idolId: "sungchan", title: "スタジャン風黒ブルゾン×白T", rankOrder: 11, season: "春秋", scene: "友達と遊び", sourceKind: "公式投稿", sourceUrl: "https://kpopping.com/kpics/240926-RIIZE-Instagram-Update-with-SUNGCHAN", note: "本物はレザースタジャン。再現はジップブルゾンで雰囲気そのまま。", scoreFit: 35, scoreCospa: 25, scoreMawashi: 26, total: 86, items: [it("zip-blouson-black"), it("white-tee"), it("black-wide-jeans")] },
  // 写真asset: coords/sungchan-4.jpg（外部URLなし）
  { id: "coord-12", idolId: "sungchan", title: "黒グラフィックT×黒ワイドジーンズ", rankOrder: 12, season: "夏", scene: "ライブ", sourceKind: "本人投稿（Weverse）", sourceUrl: "https://weverse.io/riize/artist/1-146930334?hl=ko", note: "本物はウォッシュドグレーのグラフィックT。黒Tで代用するアレンジ提案。TシャツはLで肩を落とす。", scoreFit: 33, scoreCospa: 28, scoreMawashi: 25, total: 86, items: [it("graphic-tee-black", true), it("black-wide-jeans"), it("sneaker-black")] },
  // 写真asset: coords/sungchan-1.jpg（外部URLなし）
  { id: "coord-13", idolId: "sungchan", title: "黒ロングコート×ワイドパンツ", rankOrder: 13, season: "冬", scene: "きれいめ", sourceKind: "空港", sourceUrl: "https://blog.kpopping.com/kpics/260113-riize-sungchan-at-hndgmp-airport", note: "186cmのソンチャン比で丈は短めに。173cmは膝下丈Lで脚長見え。", scoreFit: 36, scoreCospa: 22, scoreMawashi: 27, total: 85, items: [it("coat-black"), it("wide-slacks-black"), it("sneaker-white"), it("tote-black")] },
  // 写真asset: coords/yeonjun-2.jpg（外部URLなし）
  { id: "coord-14", idolId: "yeonjun", title: "黒トラックジャケット×淡色カーゴ", rankOrder: 14, season: "春秋", scene: "ライブ", sourceKind: "空港", sourceUrl: "https://www.koreaboo.com/lists/bighit-bts-txt-member-best-fashion-sense-personal-style-ranked/", note: "上黒・下淡色の逆転配色。カーゴはMで裾をためすぎない。", scoreFit: 37, scoreCospa: 23, scoreMawashi: 25, total: 85, items: [it("track-jacket-black"), it("black-tee"), it("cargo-offwhite"), it("crossbody-black")] },
  // 写真asset: coords/wonbin-2.jpg（外部URLなし）
  { id: "coord-15", idolId: "wonbin", title: "黒ショートジップ×ダメージジーンズ", rankOrder: 15, season: "春秋", scene: "ライブ", sourceKind: "空港", sourceUrl: "https://www.pannchoa.com/2024/06/theqoo-riize-wonbin-killing-it-with.html", note: "本物のジャケットは深いグリーン寄りの黒。黒ブルゾンで代用するアレンジ提案。上は短め・下はダメージで脚長効果。ジーンズは腰で穿かずジャスト位置。", scoreFit: 38, scoreCospa: 21, scoreMawashi: 24, total: 83, items: [it("zip-blouson-black", true), it("black-tee"), it("ripped-jeans")] },
  // 写真asset: coords/jiwoo-1.jpg（外部URLなし）
  { id: "coord-16", idolId: "jiwoo", title: "フェアアイル柄ニット", rankOrder: 16, season: "冬", scene: "デート", sourceKind: "公式投稿", sourceUrl: "https://kpopping.com/kpics/250226-HEARTS2HEARTS-INSTAGRAM-UPDATE-JIWOO", note: "本人のスカートを黒スリムパンツに置換したユニセックス再現。ニットは写真の茶×青柄を黒系フェアアイルで代用（アレンジ提案）。ニットはLでゆるく。", scoreFit: 34, scoreCospa: 25, scoreMawashi: 24, total: 83, items: [it("fairisle-knit", true), it("slim-black-pants"), it("sneaker-black")] },
  // 写真asset: coords/jiwoo-4.jpg（外部URLなし）
  { id: "coord-17", idolId: "jiwoo", title: "白T×ダメージジーンズ×白キャップ", rankOrder: 17, season: "夏", scene: "友達と遊び", sourceKind: "SNS掲載", sourceUrl: "https://www.fashionchingu.com/p/blue-knee-ripped-jeans-jiwoo-hearts2hearts/", note: "白×淡デニムの爽やか配色。173cm男子はTシャツLで肩落ちに。", scoreFit: 35, scoreCospa: 22, scoreMawashi: 26, total: 83, items: [it("white-tee"), it("ripped-jeans"), it("cap-white"), it("sneaker-white")] },
  // 写真asset: coords/yeonjun-4.jpg（外部URLなし）
  { id: "coord-18", idolId: "yeonjun", title: "白タンク×グレーバギージーンズ", rankOrder: 18, season: "夏", scene: "友達と遊び", sourceKind: "公式投稿", sourceUrl: "https://kpopping.com/kpics/230814-TXT-Yeonjun-Instagram-Update", note: "タンクはLでゆるく。キャップ後ろかぶりでヨンジュン感。", scoreFit: 33, scoreCospa: 26, scoreMawashi: 23, total: 82, items: [it("tank-white"), it("baggy-jeans-gray"), it("cap-black"), it("sneaker-white")] },
  // 写真asset: coords/jaemin-1.jpg（外部URLなし）
  { id: "coord-19", idolId: "jaemin", title: "ブラウンジャケット×ブルージーンズ", rankOrder: 19, season: "冬", scene: "通学", sourceKind: "空港", sourceUrl: "https://isplus.com/article/view/isp202603130039", note: "茶×黒×青の定番。ジャケットはLで肩を落とすとジェミンっぽい。", scoreFit: 35, scoreCospa: 21, scoreMawashi: 26, total: 82, items: [it("brown-jacket"), it("black-tee"), it("blue-jeans-wide"), it("shoulder-brown")] },
  // 写真asset: coords/yeonjun-1.jpg（外部URLなし）
  { id: "coord-20", idolId: "yeonjun", title: "黒コート×ジップニット×白シャツ", rankOrder: 20, season: "冬", scene: "きれいめ", sourceKind: "空港", sourceUrl: "https://ameblo.jp/kis0917jk0901/entry-12876122129.html", note: "3枚重ねでも黒基調で膨らまない。シャツの襟だけ出すのがポイント。", scoreFit: 35, scoreCospa: 20, scoreMawashi: 26, total: 81, items: [it("coat-black"), it("zip-hoodie-black"), it("white-shirt"), it("wide-slacks-black")] },
];
