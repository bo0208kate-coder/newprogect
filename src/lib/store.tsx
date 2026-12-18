import React, { createContext, useContext, useEffect, useState } from "react";
import { FALLBACK_SCENE, SCENES, type Bookmark, type Coord, type Idol, type ItemState, type ItemStates, type SavedCategory, type SavedCoord, type UserSettings, type WearLog } from "./types";
import { DEFAULT_SETTINGS, storage } from "./storage";
import { SAMPLE_COORDS, SAMPLE_IDOLS } from "../data/seed";
import { generateAutoCoords } from "./auto-coords";
type Ctx = {
  ready: boolean; loadError: string; settings: UserSettings; idols: Idol[];
  saved: SavedCoord[]; itemStates: ItemStates; compareIds: string[];
  coords: Coord[]; userCoords: Coord[]; bookmarks: Bookmark[]; wearLogs: WearLog[];
  scenes: string[]; customScenes: string[];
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
  useEffect(() => { (async () => {
    try {
      const [s, ids, sv, st, cp, uc, bm, wl, cs] = await Promise.all([
        storage.loadSettings(), storage.loadIdols(), storage.loadSaved(),
        storage.loadItemStates(), storage.loadCompare(),
        storage.loadUserCoords(), storage.loadBookmarks(), storage.loadWearLogs(),
        storage.loadCustomScenes(),
      ]);
      if (s) setSettings(s);
      setUserIdols(ids); setSaved(sv); setItemStates(st); setCompareIds(cp);
      setUserCoords(uc); setBookmarks(bm); setWearLogs(wl);
      setCustomScenes(cs.filter((x) => !SCENES.includes(x)));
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
    customScenes,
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
