// src/core/tools/registry.ts

import type { Tool } from "./ToolBase";
import { createMoveTool } from "./moveTool";
import { createBrushTool } from "./brushTool";

const toolInstances: Record<string, Tool> = {
  move: createMoveTool(),
  brush: createBrushTool(),
  eraser: {
    id: "eraser",
    cursor: "cell",
  },
  text: {
    id: "text",
    cursor: "text",
  },
};

export function getToolById(id: string): Tool | null {
  return toolInstances[id] ?? null;
}
