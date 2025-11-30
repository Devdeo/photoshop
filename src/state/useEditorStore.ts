"use client";

import { create } from "zustand";

interface EditorState {
  currentTool: string | null;
  setCurrentTool: (tool: string) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  currentTool: null,
  setCurrentTool: (tool) => set({ currentTool: tool }),
}));
