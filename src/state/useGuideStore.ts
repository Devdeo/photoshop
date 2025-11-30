
"use client";

import { create } from "zustand";

interface GuideState {
  showRulers: boolean;
  showGuides: boolean;
  snapEnabled: boolean;
  hGuides: number[];
  vGuides: number[];
  addHorizontal: (y: number) => void;
  addVertical: (x: number) => void;
  moveHGuide: (index: number, y: number) => void;
  moveVGuide: (index: number, x: number) => void;
  deleteHGuide: (index: number) => void;
  deleteVGuide: (index: number) => void;
  toggleRulers: () => void;
  toggleGuides: () => void;
  toggleSnap: () => void;
}

export const useGuideStore = create<GuideState>((set) => ({
  showRulers: true,
  showGuides: true,
  snapEnabled: true,

  hGuides: [], // array of y positions
  vGuides: [], // array of x positions

  addHorizontal: (y) => set((state) => ({ hGuides: [...state.hGuides, y] })),
  addVertical: (x) => set((state) => ({ vGuides: [...state.vGuides, x] })),

  moveHGuide: (index, y) => set((s) => {
    const arr = [...s.hGuides];
    arr[index] = y;
    return { hGuides: arr };
  }),

  moveVGuide: (index, x) => set((s) => {
    const arr = [...s.vGuides];
    arr[index] = x;
    return { vGuides: arr };
  }),

  deleteHGuide: (index) => set((s) => {
    const arr = [...s.hGuides];
    arr.splice(index, 1);
    return { hGuides: arr };
  }),

  deleteVGuide: (index) => set((s) => {
    const arr = [...s.vGuides];
    arr.splice(index, 1);
    return { vGuides: arr };
  }),

  toggleRulers: () => set((s) => ({ showRulers: !s.showRulers })),
  toggleGuides: () => set((s) => ({ showGuides: !s.showGuides })),
  toggleSnap:   () => set((s) => ({ snapEnabled: !s.snapEnabled })),
}));
