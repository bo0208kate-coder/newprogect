import type { Idol, UserSettings } from "./types";

// 保存層はここに分離する。最初は端末内保存（AsyncStorage / SQLite）、
// 将来アカウント同期が必要になったら Supabase / Firebase 等へ差し替える。
// サンプルカタログ（src/data/seed.ts）とユーザーデータは混ぜない。

export interface AppStorage {
  loadSettings(): Promise<UserSettings | null>;
  saveSettings(settings: UserSettings): Promise<void>;
  loadIdols(): Promise<Idol[]>;
  saveIdols(idols: Idol[]): Promise<void>;
}

export const DEFAULT_SETTINGS: UserSettings = {
  heightCm: 170,
  setupDone: false,
};

export function clampHeight(cm: number): number {
  return Math.min(185, Math.max(150, Math.round(cm)));
}

// 173cm基準サイズからの換算目安（仕様書より）
// 157cm以下:-2 / 158-165cm:-1 / 166-178cm:基準 / 179cm以上:+1
export function sizeOffsetForHeight(cm: number): number {
  if (cm <= 157) return -2;
  if (cm <= 165) return -1;
  if (cm <= 178) return 0;
  return 1;
}
