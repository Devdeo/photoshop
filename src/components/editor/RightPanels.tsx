
"use client";

import { LayersPanel } from "./LayersPanel";
import { BrushPanel } from "./BrushPanel";
import { TextPanel } from "./TextPanel";
import { useEditorStore } from "@/state/useEditorStore";
import AdjustmentsPanel from "./AdjustmentsPanel";

export function RightPanels() {
  const activeTool = useEditorStore((s) => s.activeTool);
  const document = useEditorStore((s) => s.document);
  const activeLayerId = useEditorStore((s) => s.activeLayerId);

  const activeLayer =
    document && activeLayerId ? document.layers[activeLayerId] : null;

  const showBrushPanel = activeTool === "brush" || activeTool === "eraser";
  const showTextPanel = activeLayer && activeLayer.type === "text";
  const showAdjustmentsPanel = activeLayer && (activeLayer as any).type === "adjustment";


  return (
    <div className="h-full flex flex-col gap-4 p-3 text-sm">
      <div className="flex-1 min-h-0">
        <LayersPanel />
      </div>
      
      <div className="border-t border-border pt-3">
        {showBrushPanel ? (
          <BrushPanel />
        ) : showTextPanel ? (
          <TextPanel />
        ) : showAdjustmentsPanel ? (
          <AdjustmentsPanel />
        ) : (
          <div className="text-muted-foreground text-xs">
            Tool / layer settings will appear here…
          </div>
        )}
      </div>
    </div>
  );
}
