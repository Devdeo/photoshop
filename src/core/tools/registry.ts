// src/core/tools/registry.ts

import type { Tool } from "./ToolBase";
import { createMoveTool } from "./moveTool";
import { createBrushTool } from "./brushTool";
import { createEraserTool } from "./eraserTool";

const toolInstances: Record<string, Tool> = {
  move: createMoveTool(),
  brush: createBrushTool(),
  eraser: createEraserTool(),
  text: {
    id: "text",
    cursor: "text",
  },
};

export function getToolById(id: string): Tool | null {
  return toolInstances[id] ?? null;
}
