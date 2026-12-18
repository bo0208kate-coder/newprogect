import React, { createContext, useContext, useEffect, useState } from "react";
import type { Idol, UserSettings } from "./types";
import { DEFAULT_SETTINGS, storage } from "./storage";
import { SAMPLE_IDOLS } from "../data/seed";
type Ctx = {
  ready: boolean; settings: UserSettings; idols: Idol[];
  saveSettings: (s: UserSettings) => Promise<void>;
  addIdol: (i: Idol) => Promise<void>;
  updateIdol: (i: Idol) => Promise<void>;
  removeIdol: (id: string) => Promise<void>;
};
const C = createContext<Ctx | null>(null);
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [userIdols, setUserIdols] = useState<Idol[]>([]);
  useEffect(() => { (async () => {
    try {
      const [s, ids] = await Promise.all([storage.loadSettings(), storage.loadIdols()]);
      if (s) setSettings(s);
      setUserIdols(ids);
    } catch { /* 保存が読めなくても初期設定から開けるようにする */ }
    setReady(true);
  })(); }, []);
  const persist = async (list: Idol[]) => { setUserIdols(list); await storage.saveIdols(list); };
  const value: Ctx = {
    ready, settings, idols: [...SAMPLE_IDOLS, ...userIdols],
    saveSettings: async (s) => { setSettings(s); await storage.saveSettings(s); },
    addIdol: async (i) => persist([...userIdols, i]),
    updateIdol: async (i) => persist(userIdols.map((x) => (x.id === i.id ? i : x))),
    removeIdol: async (id) => persist(userIdols.filter((x) => x.id !== id)),
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}
export function useApp() { const v = useContext(C); if (!v) throw new Error("AppProvider missing"); return v; }
