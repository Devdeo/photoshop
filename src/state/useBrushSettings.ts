
// src/state/useBrushSettings.ts
"use client";

import { create } from "zustand";

interface BrushSettings {
  color: string;
  size: number;
  hardness: number; // 0 = soft, 1 = hard
  smudgeStrength: number;

  setColor: (c: string) => void;
  setSize: (s: number) => void;
  setHardness: (h: number) => void;
  setSmudgeStrength: (v: number) => void;
}

export const useBrushSettings = create<BrushSettings>((set) => ({
  color: "#ffffff",
  size: 20,
  hardness: 0.7,
  smudgeStrength: 0.5,

  setColor: (c) => set({ color: c }),
  setSize: (s) => set({ size: s }),
  setHardness: (h) => set({ hardness: h }),
  setSmudgeStrength: (v) => set({ smudgeStrength: v }),
}));
