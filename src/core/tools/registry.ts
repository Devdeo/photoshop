// src/core/tools/registry.ts

import type { Tool } from "./ToolBase";
import { createMoveTool } from "./moveTool";
import { createBrushTool } from "./brushTool";
import { createEraserTool } from "./eraserTool";
import { createTextTool } from "./textTool";
import { createRectSelectTool } from "./selectRectTool";
import { createLassoTool } from "./selectLassoTool";
import { createTransformTool } from "./transformTool";
import { createCropTool } from "./cropTool";
import { createStraightenTool } from "./straightenTool";
import { createCloneTool } from "./cloneTool";
import { createHealTool } from "./healTool";
import { createLiquifyTool } from "./liquifyTool";
import { createSmudgeTool } from "./smudgeTool";
import { createPenTool } from "./penTool";
import { createPathSelectTool } from "./pathSelectTool";
import { createShapeTool } from "./shapeTool";

const toolInstances: Record<string, Tool> = {
  move: createMoveTool(),
  brush: createBrushTool(),
  eraser: createEraserTool(),
  text: createTextTool(),
  shape: createShapeTool(),
  rectSelect: createRectSelectTool(),
  lasso: createLassoTool(),
  transform: createTransformTool(),
  crop: createCropTool(),
  straighten: createStraightenTool(),
  clone: createCloneTool(),
  heal: createHealTool(),
  liquify: createLiquifyTool(),
  smudge: createSmudgeTool(),
  pen: createPenTool(),
  pathSelect: createPathSelectTool(),
};

export function getToolById(id: string): Tool | null {
  return toolInstances[id] ?? null;
}
