
// src/components/editor/RightPanels/RightPanels.tsx
"use client";

import { LayersPanel } from "../LayersPanel/LayersPanel";
import { BrushPanel } from "../BrushPanel";
import { TextPanel } from "../TextPanel";
import { useEditorStore } from "@/state/useEditorStore";
import AdjustmentsPanel from "../AdjustmentsPanel";
import FiltersPanel from "../FiltersPanel";
import LiquifyPanel from "../LiquifyPanel";
import SmudgePanel from "../SmudgePanel";
import VectorPanel from "../VectorPanel";
import LayerStylePanel from "../LayerStylePanel";
import ShapePanel from "../ShapePanel";
import AIBrushPanel from '../AIBrushPanel';
import { Button } from "@/components/ui/button";
import { PanelRight } from "lucide-react";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"


function PanelsContent() {
  const activeTool = useEditorStore((s) => s.activeTool);
  const document = useEditorStore((s) => s.document);
  const activeLayerId = useEditorStore((s) => s.activeLayerId);

  const activeLayer =
    document && activeLayerId ? document.layers[activeLayerId] : null;

  const showBrushPanel = activeTool === "brush" || activeTool === "eraser" || activeTool === "clone" || activeTool === "heal";
  const showAIBrushPanel = activeTool.startsWith("ai");
  const showTextPanel = activeLayer && activeLayer.type === "text";
  const showAdjustmentsPanel = activeLayer && (activeLayer as any).type === "adjustment";
  const showFiltersPanel = activeLayer && activeLayer.type === "raster";
  const showLiquifyPanel = activeTool === 'liquify';
  const showSmudgePanel = activeTool === 'smudge';
  const showVectorPanel = activeLayer?.type === "vector";

  return (
    <>
      <div className="flex-1 min-h-0">
        <LayersPanel />
      </div>
      
      <div className="border-t border-neutral-800 p-3 space-y-4 overflow-y-auto h-1/2">
        {showBrushPanel && <BrushPanel />}
        {showAIBrushPanel && <AIBrushPanel />}
        {showTextPanel && <TextPanel />}
        {activeLayer?.type === "vector" && <ShapePanel />}
        {showAdjustmentsPanel && <AdjustmentsPanel />}
        {showLiquifyPanel && <LiquifyPanel />}
        {showSmudgePanel && <SmudgePanel />}
        {showVectorPanel && <VectorPanel />}

        {activeLayer && (
            <LayerStylePanel />
        )}
        
        {showFiltersPanel && !showSmudgePanel && !showLiquifyPanel && <FiltersPanel />}

        {!showBrushPanel && !showTextPanel && !showAdjustmentsPanel && !showVectorPanel && !activeLayer && !showAIBrushPanel && (
          <div className="text-xs text-neutral-500">
            Select a layer to see its properties. Tool settings will also appear here.
          </div>
        )}
      </div>
    </>
  );
}


export function RightPanels() {
  return (
    <>
      {/* Desktop */}
      <div className="hidden md:flex h-full flex-col">
        <PanelsContent />
      </div>
      
      {/* Mobile */}
      <div className="md:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
                <PanelRight />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px] p-0 border-l border-neutral-800 bg-neutral-950">
             <div className="flex h-full flex-col pt-10">
                <PanelsContent />
             </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
