// src/state/useEditorStore.ts
"use client";

import { create } from "zustand";
import type { DocumentState, AnyLayer } from "@/core/document/types";
import { renderDocument } from "@/core/rendering/renderer";
import { startCrop } from "@/core/crop/cropState";
import { markDirty } from "@/core/rendering/dirtyTracker";
import { useHistoryStore } from "./useHistoryStore";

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
  | "pathSelect"
  | "aiRemoveBrush"
  | "aiFillBrush"
  | "aiDetailBrush"
  | "aiPortraitBrush"
  | "aiBlurBrush"
  | "aiStyleBrush"
  | "aiRefineBrush";

interface EditorState {
  document: DocumentState | null;
  activeTool: ToolId;
  activeLayerId: string | null;
  selectionPath: Path2D | null;
  editingMaskLayerId: string | null;

  zoom: number;
  offset: { x: number; y: number };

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

  // Actions from useHistoryStore for convenience, but delegated
  undo: () => void;
  redo: () => void;
  pushHistory: (label: string) => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  document: null,
  activeTool: "move",
  activeLayerId: null,
  selectionPath: null,
  editingMaskLayerId: null,

  zoom: 1,
  offset: { x: 50, y: 50 },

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

  // Delegate history actions to the dedicated history store
  undo: () => useHistoryStore.getState().undo(),
  redo: () => useHistoryStore.getState().redo(),
  pushHistory: (label: string) => useHistoryStore.getState().pushHistory(label),
}));
