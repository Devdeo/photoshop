// src/state/useHistoryStore.ts
import { create } from "zustand";
import type { DocumentState } from "@/core/document/types";
import { renderDocument } from "@/core/rendering/renderer";
import { useEditorStore } from "./useEditorStore";
import { markDirty } from "@/core/rendering/dirtyTracker";

export interface HistoryEntry {
  id: string;
  label: string;
  document: DocumentState;
  thumbnail: string;
}

interface HistoryState {
  history: HistoryEntry[];
  historyIndex: number;
  pushHistory: (label: string) => void;
  undo: () => void;
  redo: () => void;
  setHistoryIndex: (index: number) => void;
}

function generateThumbnail(doc: DocumentState) {
    if (!doc) return "";
    const canvas = document.createElement("canvas");
    const thumbWidth = 80;
    const thumbHeight = (doc.meta.height / doc.meta.width) * thumbWidth;
    canvas.width = thumbWidth;
    canvas.height = thumbHeight;
    const ctx = canvas.getContext("2d")!;
    if (!ctx) return "";
    ctx.scale(thumbWidth / doc.meta.width, thumbHeight / doc.meta.height);
    renderDocument(ctx, doc, null, 0);
    return canvas.toDataURL("image/png");
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  history: [],
  historyIndex: -1,

  pushHistory: (label: string) => {
    const doc = useEditorStore.getState().document;
    if (!doc) return;

    const thumb = generateThumbnail(doc);

    const snapshot: HistoryEntry = {
      id: crypto.randomUUID(),
      label,
      document: structuredClone(doc),
      thumbnail: thumb,
    };

    const { history, historyIndex } = get();
    const cleaned = history.slice(0, historyIndex + 1);

    set({
      history: [...cleaned, snapshot],
      historyIndex: cleaned.length,
    });
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex <= 0) return;
    
    const newIndex = historyIndex - 1;
    const newDoc = structuredClone(history[newIndex].document);
    markDirty(0,0,newDoc.meta.width,newDoc.meta.height);
    useEditorStore.getState().setDocument(newDoc);
    set({ historyIndex: newIndex });
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex >= history.length - 1) return;

    const newIndex = historyIndex + 1;
    const newDoc = structuredClone(history[newIndex].document);
    markDirty(0,0,newDoc.meta.width,newDoc.meta.height);
    useEditorStore.getState().setDocument(newDoc);
    set({ historyIndex: newIndex });
  },

  setHistoryIndex: (index: number) => {
    const { history } = get();
    if (index < 0 || index >= history.length) return;
    
    const newDoc = structuredClone(history[index].document);
    markDirty(0,0,newDoc.meta.width,newDoc.meta.height);
    useEditorStore.getState().setDocument(newDoc);
    set({ historyIndex: index });
  },
}));
