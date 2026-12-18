import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { FALLBACK_SCENE, SCENES, type BackupData, type Bookmark, type Coord, type CoordMeta, type CoordMetas, type Idol, type ItemState, type ItemStates, type SavedCategory, type SavedCoord, type SubstituteStates, type UpdateInfo, type UserSettings, type WardrobeItem, type WearLog } from "./types";
import { DEFAULT_SETTINGS, storage } from "./storage";
import { SAMPLE_COORDS, SAMPLE_IDOLS } from "../data/seed";
import { generateAutoCoords, generateUpdateCoords, updateDue, weekKey } from "./auto-coords";
type Ctx = {
  ready: boolean; loadError: string; settings: UserSettings; idols: Idol[];
  saved: SavedCoord[]; itemStates: ItemStates; compareIds: string[];
  coords: Coord[]; userCoords: Coord[]; bookmarks: Bookmark[]; wearLogs: WearLog[];
  scenes: string[]; customScenes: string[];
  coordMetas: CoordMetas; recentIds: string[]; searchHistory: string[];
  updateInfo: UpdateInfo; runCoordUpdate: () => Promise<{ added: number; at: number }>;
  wardrobe: WardrobeItem[]; substitutes: SubstituteStates;
  addWardrobe: (w: WardrobeItem) => Promise<void>;
  updateWardrobe: (w: WardrobeItem) => Promise<void>;
  removeWardrobe: (id: string) => Promise<void>;
  setSubstitute: (itemId: string, wardrobeId: string | null) => Promise<void>;
  setCoordMeta: (coordId: string, meta: CoordMeta) => Promise<void>;
  recordView: (coordId: string) => Promise<void>;
  addSearchHistory: (q: string) => Promise<void>;
  clearSearchHistory: () => Promise<void>;
  exportBackup: () => BackupData;
  importBackup: (raw: string) => Promise<string>;
  resetAll: () => Promise<void>;
  addScene: (name: string) => Promise<string>;
  removeScene: (name: string) => Promise<void>;
  addCoord: (c: Coord) => Promise<void>;
  addAutoCoords: (idol: Idol) => Promise<{ added: number; total: number; femaleItemShortage: boolean }>;
  updateCoord: (c: Coord) => Promise<void>;
  removeCoord: (id: string) => Promise<void>;
  addBookmark: (b: Bookmark) => Promise<void>;
  removeBookmark: (id: string) => Promise<void>;
  addWearLog: (w: WearLog) => Promise<void>;
  removeWearLog: (id: string) => Promise<void>;
  saveSettings: (s: UserSettings) => Promise<void>;
  addIdol: (i: Idol) => Promise<void>;
  updateIdol: (i: Idol) => Promise<void>;
  removeIdol: (id: string) => Promise<void>;
  isSaved: (coordId: string) => boolean;
  savedCategory: (coordId: string) => SavedCategory | null;
  toggleSaved: (coordId: string) => Promise<void>;
  setSavedCategory: (coordId: string, category: SavedCategory) => Promise<void>;
  setItemState: (itemId: string, state: ItemState | null) => Promise<void>;
  toggleCompare: (coordId: string) => Promise<boolean>;
  clearCompare: () => Promise<void>;
};
const C = createContext<Ctx | null>(null);
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [userIdols, setUserIdols] = useState<Idol[]>([]);
  const [saved, setSaved] = useState<SavedCoord[]>([]);
  const [itemStates, setItemStates] = useState<ItemStates>({});
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [userCoords, setUserCoords] = useState<Coord[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [wearLogs, setWearLogs] = useState<WearLog[]>([]);
  const [customScenes, setCustomScenes] = useState<string[]>([]);
  const [coordMetas, setCoordMetas] = useState<CoordMetas>({});
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo>({ lastUpdatedAt: 0, lastAdded: 0 });
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [substitutes, setSubstitutes] = useState<SubstituteStates>({});
  const updateRanRef = useRef(false);
  useEffect(() => { (async () => {
    try {
      const [s, ids, sv, st, cp, uc, bm, wl, cs, cm, rc, sh, ui, wd, sb] = await Promise.all([
        storage.loadSettings(), storage.loadIdols(), storage.loadSaved(),
        storage.loadItemStates(), storage.loadCompare(),
        storage.loadUserCoords(), storage.loadBookmarks(), storage.loadWearLogs(),
        storage.loadCustomScenes(), storage.loadCoordMetas(), storage.loadRecent(),
        storage.loadSearchHistory(), storage.loadUpdateInfo(),
        storage.loadWardrobe(), storage.loadSubstitutes(),
      ]);
      if (s) setSettings(s);
      setUserIdols(ids); setSaved(sv); setItemStates(st); setCompareIds(cp);
      setUserCoords(uc); setBookmarks(bm); setWearLogs(wl);
      setCustomScenes(cs.filter((x) => !SCENES.includes(x)));
      setCoordMetas(cm); setRecentIds(rc); setSearchHistory(sh); setUpdateInfo(ui);
      setWardrobe(wd); setSubstitutes(sb);
      // アプリ内自動更新: 毎週月曜日が一斉更新日。月曜以降の初回起動で全員分を更新（AI不使用、同じ週は二重更新しない）
      const loadedSettings = s ?? DEFAULT_SETTINGS;
      if (!updateRanRef.current && loadedSettings.setupDone && updateDue(ui)) {
        updateRanRef.current = true;
        const allIdols = [...SAMPLE_IDOLS, ...ids];
        const generated = generateUpdateCoords(allIdols, loadedSettings, [...SAMPLE_COORDS, ...uc]);
        const nextCoords = generated.length ? [...uc, ...generated] : uc;
        if (generated.length) { setUserCoords(nextCoords); await storage.saveUserCoords(nextCoords); }
        const info = { lastUpdatedAt: Date.now(), lastAdded: generated.length, lastUpdatedWeek: weekKey() };
        setUpdateInfo(info); await storage.saveUpdateInfo(info);
      }
    } catch {
      setLoadError("保存データを読み込めませんでした。初期設定から開きます。");
    }
    setReady(true);
  })(); }, []);
  const persistIdols = async (list: Idol[]) => { setUserIdols(list); await storage.saveIdols(list); };
  const persistSaved = async (list: SavedCoord[]) => { setSaved(list); await storage.saveSaved(list); };
  const value: Ctx = {
    ready, loadError, settings, idols: [...SAMPLE_IDOLS, ...userIdols],
    saved, itemStates, compareIds,
    coords: [...SAMPLE_COORDS, ...userCoords], userCoords, bookmarks, wearLogs,
    customScenes, coordMetas, recentIds, searchHistory, updateInfo, wardrobe, substitutes,
    addWardrobe: async (w) => { const next = [w, ...wardrobe]; setWardrobe(next); await storage.saveWardrobe(next); },
    updateWardrobe: async (w) => { const next = wardrobe.map((x) => (x.id === w.id ? w : x)); setWardrobe(next); await storage.saveWardrobe(next); },
    removeWardrobe: async (id) => {
      const next = wardrobe.filter((x) => x.id !== id); setWardrobe(next); await storage.saveWardrobe(next);
      const sb = Object.fromEntries(Object.entries(substitutes).filter(([, v]) => v !== id));
      if (Object.keys(sb).length !== Object.keys(substitutes).length) { setSubstitutes(sb); await storage.saveSubstitutes(sb); }
    },
    setSubstitute: async (itemId, wardrobeId) => {
      const next = { ...substitutes };
      if (wardrobeId) next[itemId] = wardrobeId; else delete next[itemId];
      setSubstitutes(next); await storage.saveSubstitutes(next);
    },
    runCoordUpdate: async () => {
      const generated = generateUpdateCoords([...SAMPLE_IDOLS, ...userIdols], settings, [...SAMPLE_COORDS, ...userCoords]);
      if (generated.length) {
        const next = [...userCoords, ...generated];
        setUserCoords(next); await storage.saveUserCoords(next);
      }
      const info = { lastUpdatedAt: Date.now(), lastAdded: generated.length, lastUpdatedWeek: weekKey() };
      setUpdateInfo(info); await storage.saveUpdateInfo(info);
      return { added: generated.length, at: info.lastUpdatedAt };
    },
    setCoordMeta: async (coordId, meta) => {
      const next = { ...coordMetas };
      if (!meta.memo.trim() && meta.tags.length === 0) delete next[coordId];
      else next[coordId] = { memo: meta.memo.trim(), tags: meta.tags.map((t) => t.trim()).filter(Boolean).slice(0, 10) };
      setCoordMetas(next); await storage.saveCoordMetas(next);
    },
    recordView: async (coordId) => {
      const next = [coordId, ...recentIds.filter((x) => x !== coordId)].slice(0, 10);
      setRecentIds(next); await storage.saveRecent(next);
    },
    addSearchHistory: async (q) => {
      const v = q.trim(); if (!v) return;
      const next = [v, ...searchHistory.filter((x) => x !== v)].slice(0, 8);
      setSearchHistory(next); await storage.saveSearchHistory(next);
    },
    clearSearchHistory: async () => { setSearchHistory([]); await storage.saveSearchHistory([]); },
    exportBackup: () => ({
      app: "kpop-coord", version: 1, exportedAt: new Date().toISOString(),
      settings, idols: userIdols, saved, itemStates, compareIds, userCoords,
      bookmarks, wearLogs, customScenes, coordMetas, recentIds, searchHistory, updateInfo, wardrobe, substitutes,
    }),
    importBackup: async (raw) => {
      let data: BackupData;
      try { data = JSON.parse(raw) as BackupData; } catch { return "JSONとして読み取れませんでした。エクスポートしたテキスト全体を貼り付けてください。"; }
      if (!data || data.app !== "kpop-coord" || data.version !== 1) return "このアプリのバックアップ形式ではありません。";
      const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
      const nextSettings = data.settings && typeof data.settings.heightCm === "number" ? data.settings : settings;
      const nextIdols = arr<Idol>(data.idols).filter((i) => i && i.id && i.name);
      const nextSaved = arr<SavedCoord>(data.saved).filter((s) => s && s.coordId);
      const nextCoords = arr<Coord>(data.userCoords).filter((c) => c && c.id && c.title);
      const nextBookmarks = arr<Bookmark>(data.bookmarks).filter((b) => b && b.id && b.url);
      const nextWear = arr<WearLog>(data.wearLogs).filter((w) => w && w.id && w.coordId);
      const nextScenes = arr<string>(data.customScenes).filter((s) => typeof s === "string" && !SCENES.includes(s));
      const nextCompare = arr<string>(data.compareIds).slice(0, 3);
      const nextStates = data.itemStates && typeof data.itemStates === "object" ? data.itemStates : {};
      const nextMetas = data.coordMetas && typeof data.coordMetas === "object" ? data.coordMetas : {};
      const nextRecent = arr<string>(data.recentIds).slice(0, 10);
      const nextHistory = arr<string>(data.searchHistory).slice(0, 8);
      setSettings(nextSettings); setUserIdols(nextIdols); setSaved(nextSaved);
      setItemStates(nextStates); setCompareIds(nextCompare); setUserCoords(nextCoords);
      setBookmarks(nextBookmarks); setWearLogs(nextWear); setCustomScenes(nextScenes);
      setCoordMetas(nextMetas); setRecentIds(nextRecent); setSearchHistory(nextHistory);
      const nextUpdate = data.updateInfo && typeof data.updateInfo.lastUpdatedAt === "number" ? data.updateInfo : updateInfo;
      setUpdateInfo(nextUpdate);
      const nextWardrobe = arr<WardrobeItem>(data.wardrobe).filter((w) => w && w.id && w.name);
      const nextSubstitutes = data.substitutes && typeof data.substitutes === "object" ? data.substitutes : {};
      setWardrobe(nextWardrobe); setSubstitutes(nextSubstitutes);
      await Promise.all([
        storage.saveSettings(nextSettings), storage.saveIdols(nextIdols), storage.saveSaved(nextSaved),
        storage.saveItemStates(nextStates), storage.saveCompare(nextCompare),
        storage.saveUserCoords(nextCoords), storage.saveBookmarks(nextBookmarks),
        storage.saveWearLogs(nextWear), storage.saveCustomScenes(nextScenes),
        storage.saveCoordMetas(nextMetas), storage.saveRecent(nextRecent),
        storage.saveSearchHistory(nextHistory), storage.saveUpdateInfo(nextUpdate),
        storage.saveWardrobe(nextWardrobe), storage.saveSubstitutes(nextSubstitutes),
      ]);
      return "";
    },
    resetAll: async () => {
      await storage.clearAll();
      setSettings(DEFAULT_SETTINGS); setUserIdols([]); setSaved([]); setItemStates({});
      setCompareIds([]); setUserCoords([]); setBookmarks([]); setWearLogs([]);
      setCustomScenes([]); setCoordMetas({}); setRecentIds([]); setSearchHistory([]);
      setUpdateInfo({ lastUpdatedAt: 0, lastAdded: 0 });
      setWardrobe([]); setSubstitutes({});
    },
    scenes: [...SCENES, ...customScenes.filter((x) => !SCENES.includes(x))],
    addScene: async (name) => {
      const n = name.trim();
      if (!n) return "シーン名を入力してください。";
      if (n.length > 20) return "シーン名は20文字以内にしてください。";
      if (SCENES.includes(n) || customScenes.includes(n)) return "そのシーンはすでにあります。";
      const next = [...customScenes, n]; setCustomScenes(next); await storage.saveCustomScenes(next);
      return "";
    },
    removeScene: async (name) => {
      const next = customScenes.filter((x) => x !== name);
      setCustomScenes(next); await storage.saveCustomScenes(next);
      if (userCoords.some((c) => c.scene === name)) {
        const uc = userCoords.map((c) => (c.scene === name ? { ...c, scene: FALLBACK_SCENE } : c));
        setUserCoords(uc); await storage.saveUserCoords(uc);
      }
      if (bookmarks.some((b) => b.scene === name)) {
        const bm = bookmarks.map((b) => (b.scene === name ? { ...b, scene: "" } : b));
        setBookmarks(bm); await storage.saveBookmarks(bm);
      }
    },
    addCoord: async (c) => { const next = [...userCoords, c]; setUserCoords(next); await storage.saveUserCoords(next); },
    addAutoCoords: async (idol) => {
      const all = [...SAMPLE_COORDS, ...userCoords];
      const { coords: generated, femaleItemShortage } = generateAutoCoords(idol, settings, all);
      if (generated.length > 0) {
        const next = [...userCoords, ...generated];
        setUserCoords(next); await storage.saveUserCoords(next);
      }
      const total = all.filter((c) => c.idolId === idol.id).length + generated.length;
      return { added: generated.length, total, femaleItemShortage };
    },
    updateCoord: async (c) => { const next = userCoords.map((x) => (x.id === c.id ? c : x)); setUserCoords(next); await storage.saveUserCoords(next); },
    removeCoord: async (id) => {
      const next = userCoords.filter((x) => x.id !== id); setUserCoords(next); await storage.saveUserCoords(next);
      await persistSaved(saved.filter((s) => s.coordId !== id));
      const cp = compareIds.filter((x) => x !== id); setCompareIds(cp); await storage.saveCompare(cp);
      const wl = wearLogs.filter((w) => w.coordId !== id); setWearLogs(wl); await storage.saveWearLogs(wl);
    },
    addBookmark: async (b) => { const next = [b, ...bookmarks]; setBookmarks(next); await storage.saveBookmarks(next); },
    removeBookmark: async (id) => { const next = bookmarks.filter((x) => x.id !== id); setBookmarks(next); await storage.saveBookmarks(next); },
    addWearLog: async (w) => { const next = [w, ...wearLogs]; setWearLogs(next); await storage.saveWearLogs(next); },
    removeWearLog: async (id) => { const next = wearLogs.filter((x) => x.id !== id); setWearLogs(next); await storage.saveWearLogs(next); },
    saveSettings: async (s) => { setSettings(s); await storage.saveSettings(s); },
    addIdol: async (i) => persistIdols([...userIdols, i]),
    updateIdol: async (i) => persistIdols(userIdols.map((x) => (x.id === i.id ? i : x))),
    removeIdol: async (id) => {
      await persistIdols(userIdols.filter((x) => x.id !== id));
      const removedIds = userCoords.filter((c) => c.idolId === id && c.isAuto).map((c) => c.id);
      if (removedIds.length > 0) {
        const next = userCoords.filter((c) => !removedIds.includes(c.id));
        setUserCoords(next); await storage.saveUserCoords(next);
        await persistSaved(saved.filter((s) => !removedIds.includes(s.coordId)));
        const cp = compareIds.filter((x) => !removedIds.includes(x)); setCompareIds(cp); await storage.saveCompare(cp);
      }
    },
    isSaved: (coordId) => saved.some((s) => s.coordId === coordId),
    savedCategory: (coordId) => saved.find((s) => s.coordId === coordId)?.category ?? null,
    toggleSaved: async (coordId) => {
      if (saved.some((s) => s.coordId === coordId)) await persistSaved(saved.filter((s) => s.coordId !== coordId));
      else await persistSaved([...saved, { coordId, category: "未分類", savedAt: Date.now() }]);
    },
    setSavedCategory: async (coordId, category) => {
      if (saved.some((s) => s.coordId === coordId))
        await persistSaved(saved.map((s) => (s.coordId === coordId ? { ...s, category } : s)));
      else await persistSaved([...saved, { coordId, category, savedAt: Date.now() }]);
    },
    setItemState: async (itemId, state) => {
      const next = { ...itemStates };
      if (state) next[itemId] = state; else delete next[itemId];
      setItemStates(next); await storage.saveItemStates(next);
    },
    toggleCompare: async (coordId) => {
      if (compareIds.includes(coordId)) {
        const next = compareIds.filter((id) => id !== coordId);
        setCompareIds(next); await storage.saveCompare(next); return true;
      }
      if (compareIds.length >= 3) return false;
      const next = [...compareIds, coordId];
      setCompareIds(next); await storage.saveCompare(next); return true;
    },
    clearCompare: async () => { setCompareIds([]); await storage.saveCompare([]); },
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}
export function useApp() { const v = useContext(C); if (!v) throw new Error("AppProvider missing"); return v; }
