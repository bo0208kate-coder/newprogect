import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Bookmark, Coord, CoordMetas, GenderSetting, Idol, ItemStates, SavedCoord, SubstituteStates, UpdateInfo, UserSettings, WardrobeItem, WearLog } from "./types";
export const DEFAULT_SETTINGS: UserSettings = { heightCm: 170, setupDone: false, gender: "none", updateInterval: "weekly" };
export function clampHeight(cm: number) { return Math.min(185, Math.max(150, Math.round(cm))); }
export function sizeOffsetForHeight(cm: number) {
  if (cm <= 157) return -2; if (cm <= 165) return -1; if (cm <= 178) return 0; return 1;
}
const SIZES = ["XS","S","M","L","XL","XXL"];
export function recommendedSize(baseSize173: string, heightCm: number, gender?: GenderSetting): string {
  // 基準サイズは173cm男性向け。女性設定では同じ身長でも1サイズ下げて表示する。
  const off = sizeOffsetForHeight(heightCm) + (gender === "female" ? -1 : 0);
  if (off === 0 || /ONE|普段/i.test(baseSize173)) return baseSize173;
  const inch = baseSize173.match(/^(\d+)\s*(inch|インチ|")?$/i);
  if (inch) return `${parseInt(inch[1], 10) + off}インチ`;
  const i = SIZES.indexOf(baseSize173.trim().toUpperCase());
  if (i >= 0) return SIZES[Math.min(SIZES.length - 1, Math.max(0, i + off))];
  return baseSize173;
}
const K_SETTINGS = "kpopcoord.settings.v1";
const K_IDOLS = "kpopcoord.idols.v1";
const K_SAVED = "kpopcoord.saved.v1";
const K_ITEM_STATES = "kpopcoord.itemStates.v1";
const K_COMPARE = "kpopcoord.compare.v1";
const K_USER_COORDS = "kpopcoord.userCoords.v1";
const K_BOOKMARKS = "kpopcoord.bookmarks.v1";
const K_WEAR_LOGS = "kpopcoord.wearLogs.v1";
const K_CUSTOM_SCENES = "kpopcoord.customScenes.v1";
const K_COORD_METAS = "kpopcoord.coordMetas.v1";
const K_RECENT = "kpopcoord.recent.v1";
const K_SEARCH_HISTORY = "kpopcoord.searchHistory.v1";
const K_UPDATE_INFO = "kpopcoord.updateInfo.v1";
const K_WARDROBE = "kpopcoord.wardrobe.v1";
const K_SUBSTITUTES = "kpopcoord.substitutes.v1";
export const ALL_STORAGE_KEYS = [K_SETTINGS, K_IDOLS, K_SAVED, K_ITEM_STATES, K_COMPARE, K_USER_COORDS, K_BOOKMARKS, K_WEAR_LOGS, K_CUSTOM_SCENES, K_COORD_METAS, K_RECENT, K_SEARCH_HISTORY, K_UPDATE_INFO, K_WARDROBE, K_SUBSTITUTES];
export const storage = {
  async loadSettings(): Promise<UserSettings | null> {
    const raw = await AsyncStorage.getItem(K_SETTINGS);
    return raw ? (JSON.parse(raw) as UserSettings) : null;
  },
  async saveSettings(s: UserSettings) { await AsyncStorage.setItem(K_SETTINGS, JSON.stringify(s)); },
  async loadIdols(): Promise<Idol[]> {
    const raw = await AsyncStorage.getItem(K_IDOLS);
    return raw ? (JSON.parse(raw) as Idol[]) : [];
  },
  async saveIdols(idols: Idol[]) { await AsyncStorage.setItem(K_IDOLS, JSON.stringify(idols)); },
  async loadSaved(): Promise<SavedCoord[]> {
    const raw = await AsyncStorage.getItem(K_SAVED);
    return raw ? (JSON.parse(raw) as SavedCoord[]) : [];
  },
  async saveSaved(list: SavedCoord[]) { await AsyncStorage.setItem(K_SAVED, JSON.stringify(list)); },
  async loadItemStates(): Promise<ItemStates> {
    const raw = await AsyncStorage.getItem(K_ITEM_STATES);
    return raw ? (JSON.parse(raw) as ItemStates) : {};
  },
  async saveItemStates(s: ItemStates) { await AsyncStorage.setItem(K_ITEM_STATES, JSON.stringify(s)); },
  async loadCompare(): Promise<string[]> {
    const raw = await AsyncStorage.getItem(K_COMPARE);
    return raw ? (JSON.parse(raw) as string[]).slice(0, 3) : [];
  },
  async saveCompare(ids: string[]) { await AsyncStorage.setItem(K_COMPARE, JSON.stringify(ids.slice(0, 3))); },
  async loadUserCoords(): Promise<Coord[]> {
    const raw = await AsyncStorage.getItem(K_USER_COORDS);
    return raw ? (JSON.parse(raw) as Coord[]) : [];
  },
  async saveUserCoords(list: Coord[]) { await AsyncStorage.setItem(K_USER_COORDS, JSON.stringify(list)); },
  async loadBookmarks(): Promise<Bookmark[]> {
    const raw = await AsyncStorage.getItem(K_BOOKMARKS);
    return raw ? (JSON.parse(raw) as Bookmark[]) : [];
  },
  async saveBookmarks(list: Bookmark[]) { await AsyncStorage.setItem(K_BOOKMARKS, JSON.stringify(list)); },
  async loadWearLogs(): Promise<WearLog[]> {
    const raw = await AsyncStorage.getItem(K_WEAR_LOGS);
    return raw ? (JSON.parse(raw) as WearLog[]) : [];
  },
  async saveWearLogs(list: WearLog[]) { await AsyncStorage.setItem(K_WEAR_LOGS, JSON.stringify(list)); },
  async loadCustomScenes(): Promise<string[]> {
    const raw = await AsyncStorage.getItem(K_CUSTOM_SCENES);
    return raw ? (JSON.parse(raw) as string[]).filter((s) => typeof s === "string" && s.trim()) : [];
  },
  async saveCustomScenes(list: string[]) { await AsyncStorage.setItem(K_CUSTOM_SCENES, JSON.stringify(list)); },
  async loadCoordMetas(): Promise<CoordMetas> {
    const raw = await AsyncStorage.getItem(K_COORD_METAS);
    return raw ? (JSON.parse(raw) as CoordMetas) : {};
  },
  async saveCoordMetas(m: CoordMetas) { await AsyncStorage.setItem(K_COORD_METAS, JSON.stringify(m)); },
  async loadRecent(): Promise<string[]> {
    const raw = await AsyncStorage.getItem(K_RECENT);
    return raw ? (JSON.parse(raw) as string[]).slice(0, 10) : [];
  },
  async saveRecent(ids: string[]) { await AsyncStorage.setItem(K_RECENT, JSON.stringify(ids.slice(0, 10))); },
  async loadSearchHistory(): Promise<string[]> {
    const raw = await AsyncStorage.getItem(K_SEARCH_HISTORY);
    return raw ? (JSON.parse(raw) as string[]).slice(0, 8) : [];
  },
  async saveSearchHistory(list: string[]) { await AsyncStorage.setItem(K_SEARCH_HISTORY, JSON.stringify(list.slice(0, 8))); },
  async loadUpdateInfo(): Promise<UpdateInfo> {
    const raw = await AsyncStorage.getItem(K_UPDATE_INFO);
    return raw ? (JSON.parse(raw) as UpdateInfo) : { lastUpdatedAt: 0, lastAdded: 0 };
  },
  async saveUpdateInfo(info: UpdateInfo) { await AsyncStorage.setItem(K_UPDATE_INFO, JSON.stringify(info)); },
  async loadWardrobe(): Promise<WardrobeItem[]> {
    const raw = await AsyncStorage.getItem(K_WARDROBE);
    return raw ? (JSON.parse(raw) as WardrobeItem[]).filter((w) => w && w.id && w.name) : [];
  },
  async saveWardrobe(list: WardrobeItem[]) { await AsyncStorage.setItem(K_WARDROBE, JSON.stringify(list)); },
  async loadSubstitutes(): Promise<SubstituteStates> {
    const raw = await AsyncStorage.getItem(K_SUBSTITUTES);
    return raw ? (JSON.parse(raw) as SubstituteStates) : {};
  },
  async saveSubstitutes(s: SubstituteStates) { await AsyncStorage.setItem(K_SUBSTITUTES, JSON.stringify(s)); },
  async clearAll() { for (const k of ALL_STORAGE_KEYS) await AsyncStorage.removeItem(k); },
};
