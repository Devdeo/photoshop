// src/state/useEditorStore.ts
"use client";

import { create } from "zustand";
import type { DocumentState, AnyLayer } from "@/core/document/types";
import { renderDocument } from "@/core/rendering/renderer";
import { startCrop } from "@/core/crop/cropState";
import { clearDirty, markDirty } from "@/core/rendering/dirtyTracker";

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
  | "heal"
  | "liquify"
  | "smudge"
  | "pen"
  | "pathSelect";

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
  updateLayer: (id: string, fn: (l: AnyLayer) => Partial<AnyLayer>) => void;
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
  offset: { x: 50, y: 50 },

  history: [],
  historyIndex: -1,

  setDocument: (doc) => {
    markDirty(0,0,doc.meta.width,doc.meta.height);
    set({ document: doc })
  },

  setActiveTool: (tool) => {
    const doc = get().document;
    if (tool === 'crop' && doc) {
      startCrop(doc.meta.width, doc.meta.height);
      markDirty(0,0,doc.meta.width,doc.meta.height);
    }
    set({ activeTool: tool });
  },
  
  setSelectionPath: (path) => set({ selectionPath: path }),

  updateLayer: (id, fn) => {
    set(state => {
      if (!state.document) return state;
      const oldLayer = state.document.layers[id];
      const updatedProps = fn(oldLayer);
      const newLayer = { ...oldLayer, ...updatedProps };
      markDirty(0,0,state.document.meta.width, state.document.meta.height);
      const newDoc: DocumentState = {
        ...state.document,
        layers: { ...state.document.layers, [id]: newLayer },
      };
      return { document: newDoc };
    });
  },

  setEditingMaskLayer: (layerId) => set({ editingMaskLayerId: layerId }),

  setZoom: (zoom) => {
    const clamped = Math.min(Math.max(zoom, 0.1), 16);
    markDirty(0,0,get().document?.meta.width ?? 0, get().document?.meta.height ?? 0);
    set({ zoom: clamped });
  },

  setOffset: (x, y) => {
    markDirty(0,0,get().document?.meta.width ?? 0, get().document?.meta.height ?? 0);
    set({ offset: { x, y } });
  },

  addLayer: (layer) => {
    set(state => {
      if (!state.document) return state;
      markDirty(0,0,state.document.meta.width, state.document.meta.height);
      const newDoc = {
        ...state.document,
        layers: { ...state.document.layers, [layer.id]: layer },
        layerOrder: [layer.id, ...state.document.layerOrder],
      };
      return { document: newDoc };
    });
  },

  addNewLayer: (layer) => {
    set(state => {
      if (!state.document) return state;
      markDirty(0,0,state.document.meta.width, state.document.meta.height);
      const newDoc: DocumentState = {
        ...state.document,
        layers: { ...state.document.layers, [layer.id]: layer },
        layerOrder: [layer.id, ...state.document.layerOrder],
      };
      return { document: newDoc, activeLayerId: layer.id };
    });
  },

  setActiveLayer: (id) => set({ activeLayerId: id, editingMaskLayerId: null }),

  toggleLayerVisibility: (id) => {
    set(state => {
      if (!state.document) return state;
      const layer = state.document.layers[id];
      const updated = { ...layer, visible: !layer.visible };
      markDirty(0,0,state.document.meta.width, state.document.meta.height);
      const newDoc = {
        ...state.document,
        layers: { ...state.document.layers, [id]: updated },
      };
      return { document: newDoc };
    });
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
    set(state => {
      if (state.historyIndex <= 0) return state;
      const newIndex = state.historyIndex - 1;
      const doc = structuredClone(state.history[newIndex].document);
      markDirty(0,0,doc.meta.width,doc.meta.height);
      return {
        historyIndex: newIndex,
        document: doc,
      };
    });
  },

  redo: () => {
    set(state => {
      if (state.historyIndex >= state.history.length - 1) return state;
      const newIndex = state.historyIndex + 1;
      const doc = structuredClone(state.history[newIndex].document);
      markDirty(0,0,doc.meta.width,doc.meta.height);
      return {
        historyIndex: newIndex,
        document: doc,
      };
    });
  },
  
  setHistoryIndex: (index) => {
    const state = get();
    const doc = structuredClone(state.history[index].document);
    markDirty(0,0,doc.meta.width,doc.meta.height);
    set({ historyIndex: index, document: doc });
  },
}));
