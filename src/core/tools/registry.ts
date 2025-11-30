// src/core/tools/registry.ts

import type { Tool } from "./ToolBase";
import { createMoveTool } from "./moveTool";
import { createBrushTool } from "./brushTool";
import { createEraserTool } from "./eraserTool";
import { createRectSelectTool } from "./selectRectTool";
import { createLassoTool } from "./selectLassoTool";

const toolInstances: Record<string, Tool> = {
  move: createMoveTool(),
  brush: createBrushTool(),
  eraser: createEraserTool(),
  text: {
    id: "text",
    cursor: "text",
  },
  rectSelect: createRectSelectTool(),
  lasso: createLassoTool(),
};

export function getToolById(id: string): Tool | null {
  return toolInstances[id] ?? null;
}
