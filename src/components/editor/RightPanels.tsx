"use client";

import { LayersPanel } from "./LayersPanel";
import { BrushPanel } from "./BrushPanel";
import { useEditorStore } from "@/state/useEditorStore";

export function RightPanels() {
  const activeTool = useEditorStore((s) => s.activeTool);

  return (
    <div className="h-full flex flex-col gap-4 p-3 text-sm">
      <LayersPanel />

      <div className="border-t border-border pt-3">
        {activeTool === "brush" || activeTool === "eraser" ? (
          <BrushPanel />
        ) : (
          <div className="text-muted-foreground text-xs">
            Tool settings will appear here…
          </div>
        )}
      </div>
    </div>
  );
}
