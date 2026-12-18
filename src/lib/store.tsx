import React, { createContext, useContext, useEffect, useState } from "react";
import type { Idol, ItemState, ItemStates, SavedCategory, SavedCoord, UserSettings } from "./types";
import { DEFAULT_SETTINGS, storage } from "./storage";
import { SAMPLE_IDOLS } from "../data/seed";
type Ctx = {
  ready: boolean; loadError: string; settings: UserSettings; idols: Idol[];
  saved: SavedCoord[]; itemStates: ItemStates; compareIds: string[];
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
  useEffect(() => { (async () => {
    try {
      const [s, ids, sv, st, cp] = await Promise.all([
        storage.loadSettings(), storage.loadIdols(), storage.loadSaved(),
        storage.loadItemStates(), storage.loadCompare(),
      ]);
      if (s) setSettings(s);
      setUserIdols(ids); setSaved(sv); setItemStates(st); setCompareIds(cp);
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
    saveSettings: async (s) => { setSettings(s); await storage.saveSettings(s); },
    addIdol: async (i) => persistIdols([...userIdols, i]),
    updateIdol: async (i) => persistIdols(userIdols.map((x) => (x.id === i.id ? i : x))),
    removeIdol: async (id) => persistIdols(userIdols.filter((x) => x.id !== id)),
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
