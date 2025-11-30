// src/components/editor/LeftToolbar/LeftToolbar.tsx
"use client";

import { useEditorStore, type ToolId } from "@/state/useEditorStore";
import { Brush, Eraser, Move, Type, Square, Lasso, MousePointer, Crop, RotateCcw, Copy, Droplet, Waves, Hand, Pen, MoveUpLeft } from "lucide-react";

const tools: { id: ToolId; label: string; icon: React.ReactNode }[] = [
  { id: "move", label: "Pan", icon: <Move size={20} /> },
  { id: "transform", label: "Transform", icon: <MousePointer size={20} /> },
  { id: "rectSelect", label: "Rectangle Select", icon: <Square size={20} /> },
  { id: "lasso", label: "Lasso Select", icon: <Lasso size={20} /> },
  { id: "pen", label: "Pen", icon: <Pen size={20} /> },
  { id: "pathSelect", label: "Path Select", icon: <MoveUpLeft size={20} /> },
  { id: "brush", label: "Brush", icon: <Brush size={20} /> },
  { id: "eraser", label: "Eraser", icon: <Eraser size={20} /> },
  { id: "clone", label: "Clone", icon: <Copy size={20} /> },
  { id: "heal", label: "Heal", icon: <Droplet size={20} /> },
  { id: "liquify", label: "Liquify", icon: <Waves size={20} /> },
  { id: "smudge", label: "Smudge", icon: <Hand size={20} /> },
  { id: "text", label: "Text", icon: <Type size={20} /> },
  { id: "shape", label: "Shape", icon: <div className="w-5 h-5 bg-current rounded-sm" /> },
  { id: "crop", label: "Crop", icon: <Crop size={20} /> },
  { id: "straighten", label: "Straighten", icon: <RotateCcw size={20} /> },
];

export function LeftToolbar() {
  const activeTool = useEditorStore((s) => s.activeTool);
  const setActiveTool = useEditorStore((s) => s.setActiveTool);

  return (
    <div className="flex-1 flex flex-col items-center py-3 gap-2">
      {tools.map((tool) => {
        const isActive = activeTool === tool.id;
        return (
          <button
            key={tool.id}
            onClick={() => setActiveTool(tool.id as any)}
            className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-medium transition ${
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-foreground hover:bg-accent"
            }`}
            title={tool.label}
          >
            {tool.icon}
          </button>
        );
      })}
    </div>
  );
}
