"use client";

import { useState, type ComponentType } from "react";
import { CanvasArea } from "@/components/editor/canvas-area";
import { EditorToolbar, type Tool } from "@/components/editor/editor-toolbar";
import { PropertiesPanel } from "@/components/editor/properties-panel";

export default function EditorPage() {
  const [activeTool, setActiveTool] = useState<Tool>("select");

  return (
    <div className="grid h-full grid-cols-[80px_1fr_360px] bg-background">
      <EditorToolbar activeTool={activeTool} onToolSelect={setActiveTool} />
      <div className="flex items-center justify-center p-4 overflow-hidden">
        <CanvasArea />
      </div>
      <PropertiesPanel activeTool={activeTool} />
    </div>
  );
}
