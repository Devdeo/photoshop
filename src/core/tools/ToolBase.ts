// src/core/tools/ToolBase.ts

import type { DocumentState } from "@/core/document/types";
import type { useHistoryStore } from "@/state/useHistoryStore";
import type { useEditorStore } from "@/state/useEditorStore";

export interface PointerData {
  x: number;
  y: number;
  pressure: number;
  buttons: number;
  shiftKey: boolean;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}

export interface ToolContext {
  document: DocumentState;
  activeLayerId: string | null;
  history: ReturnType<typeof useHistoryStore>['getState'];
  dispatch: (update: Partial<ReturnType<typeof useEditorStore>['getState']>) => void;
  setDocument: (doc: DocumentState) => void;
  setActiveLayer: (id: string | null) => void;
  markDirty: (x: number, y: number, w: number, h: number) => void;
  snapPosition: (x: number, y: number) => { x: number, y: number };
}

export interface Tool {
  id: string;
  label: string;
  icon?: string;
  cursor: string;

  onPointerDown?(evt: PointerData, ctx: ToolContext): void;
  onPointerMove?(evt: PointerData, ctx: ToolContext): void;
  onPointerUp?(evt: PointerData, ctx: ToolContext): void;
  onKeyDown?(evt: KeyboardEvent, ctx: ToolContext): void;
  onKeyUp?(evt: KeyboardEvent, ctx: ToolContext): void;

  renderOverlay?(ctx2d: CanvasRenderingContext2D, ctx: ToolContext): void;
}
