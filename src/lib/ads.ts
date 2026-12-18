// 広告設定。実際の広告コードはまだ入れていない。
// AdSense等の審査が通ったら、provider と各スロットIDを設定し、
// src/components/ad-slot.tsx の TODO 箇所に広告タグを差し込む。
export const AD_CONFIG = {
  // 広告を実際に配信するか。審査前は false のまま。
  enabled: false,
  // "adsense" など。審査後に設定する。
  provider: "" as "" | "adsense",
  // AdSenseのパブリッシャーID（ca-pub-...）。審査後に設定する。
  publisherId: "",
  // 枠ごとのスロットID。審査後に設定する。
  slots: {
    exploreBottom: "",
    coordDetail: "",
  } as Record<string, string>,
  // 審査前に「広告枠」プレースホルダーを表示するか。
  // 公開直後で見た目を優先する場合は false にする（枠の場所はコード上に残る）。
  showPlaceholder: true,
};
