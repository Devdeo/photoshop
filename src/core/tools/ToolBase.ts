// src/core/tools/ToolBase.ts

export interface ToolContext {
  startAction: (label: string) => void;
}

export interface PointerData {
  x: number;
  y: number;
}

export interface Tool {
  id: string;
  cursor: string;

  onPointerDown?: (e: PointerData, ctx: ToolContext) => void;
  onPointerMove?: (e: PointerData, ctx: ToolContext) => void;
  onPointerUp?: (e: PointerData, ctx: ToolContext) => void;
}
