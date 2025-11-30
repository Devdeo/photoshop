// src/core/tools/registry.ts

import type { Tool } from "./ToolBase";
import { useEditorStore } from "@/state/useEditorStore";
import { createMoveTool } from "./moveTool";
import { createBrushTool } from "./brushTool";
import { createEraserTool } from "./eraserTool";
import { createTextTool } from "./textTool";
import { createRectSelectTool } from "./selectRectTool";
import { createLassoTool } from "./selectLassoTool";
import { createTransformTool } from "./transformTool";
import { createCropTool } from "./cropTool";
import { createCloneTool } from "./cloneTool";
import { createHealTool } from "./healTool";
import { createLiquifyTool } from "./liquifyTool";
import { createSmudgeTool } from "./smudgeTool";
import { createPenTool } from "./penTool";
import { createPathSelectTool } from "./pathSelectTool";
import { createShapeTool } from "./shapeTool";

const toolInstances: Record<string, Tool> = {};

export function registerTools() {
  const tools: Tool[] = [
    createMoveTool(),
    createBrushTool(),
    createEraserTool(),
    createTextTool(),
    createShapeTool(),
    createRectSelectTool(),
    createLassoTool(),
    createTransformTool(),
    createCropTool(),
    createCloneTool(),
    createHealTool(),
    createLiquifyTool(),
    createSmudgeTool(),
    createPenTool(),
    createPathSelectTool(),
  ];

  tools.forEach(tool => {
    toolInstances[tool.id] = tool;
  });
}

export function getToolById(id: string): Tool | null {
  return toolInstances[id] ?? null;
}

export function getActiveTool(): Tool | null {
  const activeToolId = useEditorStore.getState().activeTool;
  return getToolById(activeToolId);
}
