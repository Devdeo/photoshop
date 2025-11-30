// src/core/tools/brushTool.ts

import type { Tool } from "./ToolBase";

export function createBrushTool(): Tool {
  return {
    id: "brush",
    cursor: "crosshair",
    // drawing logic will be added later
  };
}
