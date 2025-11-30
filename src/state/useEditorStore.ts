// src/state/useEditorStore.ts
"use client";

import { create } from "zustand";
import type { DocumentState, AnyLayer } from "@/core/document/types";

export type ToolId =
  | "move"
  | "brush"
  | "eraser"
  | "text"
  | "lasso"
  | "shape";

interface HistoryEntry {
  id: string;
  label: string;
  document: DocumentState;
}

interface EditorState {
  document: DocumentState | null;
  activeTool: ToolId;
  activeLayerId: string | null;

  zoom: number;
  offset: { x: number; y: number };

  history: HistoryEntry[];
  historyIndex: number;

  // actions
  setDocument: (doc: DocumentState) => void;
  setActiveTool: (tool: ToolId) => void;
  updateLayer: (id: string, fn: (l: AnyLayer) => AnyLayer) => void;

  pushHistory: (label: string) => void;
  undo: () => void;
  redo: () => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  document: null,
  activeTool: "move",
  activeLayerId: null,

  zoom: 1,
  offset: { x: 0, y: 0 },

  history: [],
  historyIndex: -1,

  setDocument(doc) {
    set({ document: doc });
  },

  setActiveTool(tool) {
    set({ activeTool: tool });
  },

  updateLayer(id, fn) {
    const doc = get().document;
    if (!doc) return;

    const updated = fn(doc.layers[id]);
    const newDoc: DocumentState = {
      ...doc,
      layers: { ...doc.layers, [id]: updated },
    };

    set({ document: newDoc });
  },

  pushHistory(label) {
    const state = get();
    if (!state.document) return;

    const snapshot: HistoryEntry = {
      id: crypto.randomUUID(),
      label,
      document: structuredClone(state.document),
    };

    const cleaned = state.history.slice(0, state.historyIndex + 1);

    set({
      history: [...cleaned, snapshot],
      historyIndex: cleaned.length,
    });
  },

  undo() {
    const state = get();
    if (state.historyIndex <= 0) return;

    const newIndex = state.historyIndex - 1;
    set({
      historyIndex: newIndex,
      document: structuredClone(state.history[newIndex].document),
    });
  },

  redo() {
    const state = get();
    if (state.historyIndex >= state.history.length - 1) return;

    const newIndex = state.historyIndex + 1;
    set({
      historyIndex: newIndex,
      document: structuredClone(state.history[newIndex].document),
    });
  },
}));
