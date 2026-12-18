export type UserSettings = { heightCm: number; setupDone: boolean };
export type Idol = {
  id: string; name: string; groupName: string; memo?: string;
  photoUrl?: string; photoSourceUrl?: string; photoSourceLabel?: string;
  photoStatus: "idle" | "loading" | "found" | "not_found" | "failed";
  isSample: boolean;
};
export type Item = {
  id: string; name: string; store: string; category: string; color: string;
  priceYen: number; priceCheckedOn: string; productUrl: string;
  imageUrl?: string; imageAssetKey?: string; baseSize173: string; isArrange?: boolean;
};
export type Coord = {
  id: string; idolId: string; title: string; rankOrder: number;
  season: "冬" | "春秋" | "夏"; scene: string; sourceKind: string;
  photoUrl?: string; photoAssetKey?: string; sourceUrl?: string; note?: string;
  scoreFit: number; scoreCospa: number; scoreMawashi: number; total: number;
  items: Item[];
};
export type SavedCategory = "未分類" | "着たい" | "試した" | "アーカイブ";
export const SAVED_CATEGORIES: SavedCategory[] = ["未分類", "着たい", "試した", "アーカイブ"];
export type SavedCoord = { coordId: string; category: SavedCategory; savedAt: number };
export type ItemState = "owned" | "want";
export type ItemStates = Record<string, ItemState>;
