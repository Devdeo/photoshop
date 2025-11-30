
// src/state/useEditorStore.ts
"use client";

import { create } from "zustand";
import type { DocumentState, AnyLayer } from "@/core/document/types";
import { renderDocument } from "@/core/rendering/renderer";
import { startCrop } from "@/core/crop/cropState";

export type ToolId =
  | "move"
  | "brush"
  | "eraser"
  | "text"
  | "lasso"
  | "shape"
  | "rectSelect"
  | "transform"
  | "crop"
  | "straighten"
  | "clone"
  | "heal";

export interface HistoryEntry {
  id: string;
  label: string;
  document: DocumentState;
  thumbnail: string;
}

interface EditorState {
  document: DocumentState | null;
  activeTool: ToolId;
  activeLayerId: string | null;
  selectionPath: Path2D | null;
  editingMaskLayerId: string | null;

  zoom: number;
  offset: { x: number; y: number };

  history: HistoryEntry[];
  historyIndex: number;

  setDocument: (doc: DocumentState) => void;
  setActiveTool: (tool: ToolId) => void;
  updateLayer: (id: string, fn: (l: AnyLayer) => AnyLayer) => void;
  updateLayerPosition: (id: string, x: number, y: number) => void;
  setEditingMaskLayer: (layerId: string | null) => void;

  setZoom: (zoom: number) => void;
  setOffset: (x: number, y: number) => void;
  setSelectionPath: (path: Path2D | null) => void;

  addLayer: (layer: AnyLayer) => void;
  addNewLayer: (layer: AnyLayer) => void;
  setActiveLayer: (id: string | null) => void;
  toggleLayerVisibility: (id: string) => void;

  pushHistory: (label: string) => void;
  undo: () => void;
  redo: () => void;
  setHistoryIndex: (index: number) => void;
}

function generateThumbnail(doc: DocumentState) {
    const canvas = document.createElement("canvas");
    const thumbWidth = 80;
    const thumbHeight = (doc.meta.height / doc.meta.width) * thumbWidth;
    canvas.width = thumbWidth;
    canvas.height = thumbHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(thumbWidth / doc.meta.width, thumbHeight / doc.meta.height);
    renderDocument(ctx, doc, null, 0);
    return canvas.toDataURL("image/png");
}

export const useEditorStore = create<EditorState>((set, get) => ({
  document: null,
  activeTool: "move",
  activeLayerId: null,
  selectionPath: null,
  editingMaskLayerId: null,

  zoom: 1,
  offset: { x: 0, y: 0 },

  history: [],
  historyIndex: -1,

  setDocument: (doc) => set({ document: doc }),

  setActiveTool: (tool) => {
    const doc = get().document;
    if (tool === 'crop' && doc) {
      startCrop(doc.meta.width, doc.meta.height);
    }
    set({ activeTool: tool });
    if (tool !== 'rectSelect' && tool !== 'lasso') {
        // set({selectionPath: null});
    }
  },
  
  setSelectionPath: (path) => set({ selectionPath: path }),

  updateLayer: (id, fn) => {
    const doc = get().document;
    if (!doc) return;

    const updated = fn(doc.layers[id]);
    const newDoc: DocumentState = {
      ...doc,
      layers: { ...doc.layers, [id]: updated },
    };

    set({ document: newDoc });
  },

  updateLayerPosition: (id, x, y) => {
    const doc = get().document;
    if (!doc) return;
    const layer = doc.layers[id];
    if (!layer) return;

    const updated: AnyLayer = {
      ...layer,
      position: { x, y },
    };

    const newDoc: DocumentState = {
      ...doc,
      layers: {
        ...doc.layers,
        [id]: updated,
      },
    };

    set({ document: newDoc });
  },

  setEditingMaskLayer: (layerId) => set({ editingMaskLayerId: layerId }),

  setZoom: (zoom) => {
    const clamped = Math.min(Math.max(zoom, 0.1), 8);
    set({ zoom: clamped });
  },

  setOffset: (x, y) => set({ offset: { x, y } }),

  addLayer: (layer) => {
    const doc = get().document;
    if (!doc) return;

    const newDoc = {
      ...doc,
      layers: { ...doc.layers, [layer.id]: layer },
      layerOrder: [layer.id, ...doc.layerOrder],
    };

    set({ document: newDoc });
  },

  addNewLayer: (layer) => {
    const doc = get().document;
    if (!doc) return;
  
    const newDoc: DocumentState = {
      ...doc,
      layers: { ...doc.layers, [layer.id]: layer },
      layerOrder: [layer.id, ...doc.layerOrder],
    };
  
    set({ document: newDoc, activeLayerId: layer.id });
  },

  setActiveLayer: (id) => set({ activeLayerId: id, editingMaskLayerId: null }),

  toggleLayerVisibility: (id) => {
    const doc = get().document;
    if (!doc) return;

    const layer = doc.layers[id];
    const updated = { ...layer, visible: !layer.visible };

    const newDoc = {
      ...doc,
      layers: { ...doc.layers, [id]: updated },
    };

    set({ document: newDoc });
  },

  pushHistory: (label) => {
    const state = get();
    if (!state.document) return;

    const thumb = generateThumbnail(state.document);

    const snapshot: HistoryEntry = {
      id: crypto.randomUUID(),
      label,
      document: structuredClone(state.document),
      thumbnail: thumb,
    };

    const cleaned = state.history.slice(0, state.historyIndex + 1);

    set({
      history: [...cleaned, snapshot],
      historyIndex: cleaned.length,
    });
  },

  undo: () => {
    const state = get();
    if (state.historyIndex <= 0) return;

    const newIndex = state.historyIndex - 1;
    set({
      historyIndex: newIndex,
      document: structuredClone(state.history[newIndex].document),
    });
  },

  redo: () => {
    const state = get();
    if (state.historyIndex >= state.history.length - 1) return;

    const newIndex = state.historyIndex + 1;
    set({
      historyIndex: newIndex,
      document: structuredClone(state.history[newIndex].document),
    });
  },
  
  setHistoryIndex: (index) => set({ historyIndex: index }),
}));
