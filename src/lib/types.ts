export type UserSettings = {
  heightCm: number; // 150-185, default 170
  setupDone: boolean;
};

export type Idol = {
  id: string;
  name: string;
  groupName: string;
  memo?: string;
  photoUrl?: string;
  photoSourceUrl?: string;
  photoSourceLabel?: string;
  photoStatus: "idle" | "loading" | "found" | "not_found" | "failed";
  isSample: boolean;
};

export type Coord = {
  id: string;
  idolId: string;
  title: string;
  rankOrder: number;
  season: "冬" | "春秋" | "夏";
  scene: string;
  sourceKind: string;
  scoreFit: number; // 身長映え /40
  scoreCospa: number; // コスパ /30
  scoreMawashi: number; // 着回し /30
  total: number; // /100
};

export type Item = {
  id: string;
  name: string;
  store: string;
  category: string;
  color: string;
  priceYen: number;
  priceCheckedOn: string;
  productUrl: string; // 商品詳細ページの直リンクのみ
  baseSize173: string;
};
