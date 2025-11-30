
// src/core/tools/registry.ts

import type { Tool } from "./ToolBase";
import { createMoveTool } from "./moveTool";
import { createBrushTool } from "./brushTool";
import { createEraserTool } from "./eraserTool";
import { createTextTool } from "./textTool";
import { createShapeTool } from "./shapeTool";
import { createRectSelectTool } from "./selectRectTool";
import { createLassoTool } from "./selectLassoTool";
import { createTransformTool } from "./transformTool";
import { createCropTool } from "./cropTool";
import { createStraightenTool } from "./straightenTool";
import { createCloneTool } from "./cloneTool";
import { createHealTool } from "./healTool";
import { createLiquifyTool } from "./liquifyTool";
import { createSmudgeTool } from "./smudgeTool";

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
};

export function getToolById(id: string): Tool | null {
  return toolInstances[id] ?? null;
}
