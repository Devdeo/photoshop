// src/state/useBrushSettings.ts
"use client";

import { create } from "zustand";

interface BrushSettings {
  color: string;
  size: number;
  hardness: number; // 0 = soft, 1 = hard

  setColor: (c: string) => void;
  setSize: (s: number) => void;
  setHardness: (h: number) => void;
}

export const useBrushSettings = create<BrushSettings>((set) => ({
  color: "#ffffff",
  size: 20,
  hardness: 0.7,

  setColor: (c) => set({ color: c }),
  setSize: (s) => set({ size: s }),
  setHardness: (h) => set({ hardness: h }),
}));
