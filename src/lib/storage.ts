import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Idol, ItemStates, SavedCoord, UserSettings } from "./types";
export const DEFAULT_SETTINGS: UserSettings = { heightCm: 170, setupDone: false };
export function clampHeight(cm: number) { return Math.min(185, Math.max(150, Math.round(cm))); }
export function sizeOffsetForHeight(cm: number) {
  if (cm <= 157) return -2; if (cm <= 165) return -1; if (cm <= 178) return 0; return 1;
}
const SIZES = ["XS","S","M","L","XL","XXL"];
export function recommendedSize(baseSize173: string, heightCm: number): string {
  const off = sizeOffsetForHeight(heightCm);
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
};
