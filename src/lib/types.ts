export type GenderSetting = "male" | "female" | "none";
export type TargetGender = "male" | "female" | "unisex";
export const GENDER_OPTIONS: { value: GenderSetting; label: string }[] = [
  { value: "male", label: "男性" },
  { value: "female", label: "女性" },
  { value: "none", label: "指定しない" },
];
export const TARGET_GENDER_OPTIONS: { value: TargetGender; label: string }[] = [
  { value: "male", label: "男性向け" },
  { value: "female", label: "女性向け" },
  { value: "unisex", label: "ユニセックス" },
];
export const genderLabel = (g?: GenderSetting) => GENDER_OPTIONS.find((o) => o.value === g)?.label ?? "指定しない";
export const targetGenderLabel = (g?: TargetGender) => TARGET_GENDER_OPTIONS.find((o) => o.value === g)?.label ?? "ユニセックス";
export type UpdateInterval = "daily" | "weekly" | "manual";
export const UPDATE_INTERVAL_OPTIONS: { value: UpdateInterval; label: string }[] = [
  { value: "daily", label: "毎日" },
  { value: "weekly", label: "週1回" },
  { value: "manual", label: "手動のみ" },
];
export type UpdateInfo = { lastUpdatedAt: number; lastAdded: number; lastUpdatedWeek?: string }; // lastUpdatedWeek: 更新済みの週（その週の月曜 YYYY-MM-DD）
export type UserSettings = { heightCm: number; setupDone: boolean; gender?: GenderSetting; updateInterval?: UpdateInterval };
export type Idol = {
  id: string; name: string; groupName: string; memo?: string;
  photoUrl?: string; photoSourceUrl?: string; photoSourceLabel?: string;
  gender?: TargetGender;
  photoStatus: "idle" | "loading" | "found" | "not_found" | "failed";
  isSample: boolean;
};
export type Item = {
  id: string; name: string; store: string; category: string; color: string;
  priceYen: number; priceCheckedOn: string; productUrl: string;
  imageUrl?: string; imageAssetKey?: string; baseSize173: string; isArrange?: boolean; targetGender?: TargetGender;
};
export type Coord = {
  id: string; idolId: string; title: string; rankOrder: number;
  season: "冬" | "春秋" | "夏"; scene: string; sourceKind: string;
  photoUrl?: string; photoAssetKey?: string; sourceUrl?: string; note?: string;
  scoreFit: number; scoreCospa: number; scoreMawashi: number; total: number;
  items: Item[]; isUser?: boolean; isAuto?: boolean; autoKey?: string; createdAt?: number; targetGender?: TargetGender; addedByUpdate?: boolean;
};
export type SavedCategory = "未分類" | "着たい" | "試した" | "アーカイブ";
export const SAVED_CATEGORIES: SavedCategory[] = ["未分類", "着たい", "試した", "アーカイブ"];
export type SavedCoord = { coordId: string; category: SavedCategory; savedAt: number };
export type ItemState = "owned" | "want";
export type ItemStates = Record<string, ItemState>;

export const SEASONS: Coord["season"][] = ["冬", "春秋", "夏"];
export const SCENES = ["通学", "学校帰り", "デート", "友達と遊び", "ライブ", "推し活イベント", "カフェ", "写真撮影", "バイト", "旅行", "運動", "雨の日", "きれいめ", "フォーマル", "部屋着"];
export const FALLBACK_SCENE = "未分類";
export const ITEM_CATEGORIES = ["トップス", "ボトムス", "アウター", "シューズ", "小物"];
export type Bookmark = {
  id: string; url: string; title: string; memo: string;
  member: string; season: string; kind: string; scene?: string; createdAt: number;
};
export type WearLog = { id: string; coordId: string; date: string; memo: string; createdAt: number };
export type CoordMeta = { memo: string; tags: string[] };
// 手持ち服: 自分の服を写真で登録したもの
export type WardrobeItem = {
  id: string; name: string; category: string; color: string; colorHex?: string;
  season: Coord["season"] | "通年"; photoUrl?: string; memo?: string; createdAt: number;
};
export const WARDROBE_SEASONS: WardrobeItem["season"][] = ["通年", "冬", "春秋", "夏"];
// 代用: コーデのアイテムID -> 代用する手持ち服ID（入っている間は「あと買う分」から除外）
export type SubstituteStates = Record<string, string>;
export type CoordMetas = Record<string, CoordMeta>;
export type BackupData = {
  app: "kpop-coord"; version: 1; exportedAt: string;
  settings: UserSettings; idols: Idol[]; saved: SavedCoord[]; itemStates: ItemStates;
  compareIds: string[]; userCoords: Coord[]; bookmarks: Bookmark[]; wearLogs: WearLog[];
  customScenes: string[]; coordMetas: CoordMetas; recentIds: string[]; searchHistory: string[]; updateInfo?: UpdateInfo;
  wardrobe?: WardrobeItem[]; substitutes?: SubstituteStates;
};
