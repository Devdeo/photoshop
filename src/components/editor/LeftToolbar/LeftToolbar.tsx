
// src/components/editor/LeftToolbar/LeftToolbar.tsx
"use client";

import { useEditorStore, type ToolId } from "@/state/useEditorStore";
import { Brush, Eraser, Move, Type, Square, Lasso, MousePointer, Crop, RotateCcw, Copy, Droplet, Waves, Hand, Pen, MoveUpLeft, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";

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
  { id: "aiRemoveBrush", label: "Magic Remove", icon: <Wand2 size={20} /> },
  { id: "aiFillBrush", label: "Smart Fill", icon: <Sparkles size={20} /> },
];

export function LeftToolbar({ mobile = false }: { mobile?: boolean }) {
  const activeTool = useEditorStore((s) => s.activeTool);
  const setActiveTool = useEditorStore((s) => s.setActiveTool);

  const containerClasses = mobile
    ? "flex-row items-center overflow-x-auto px-2"
    : "flex-col items-center py-2 md:gap-1 overflow-y-auto";

  return (
    <div className={`flex flex-1 h-full ${containerClasses}`}>
      {tools.map((tool) => {
        const isActive = activeTool === tool.id;
        return (
          <Button
            key={tool.id}
            variant={isActive ? 'primary' : 'ghost'}
            size="icon"
            onClick={() => setActiveTool(tool.id as any)}
            className={`w-10 h-10 flex-shrink-0 rounded-md 
              ${isActive 
                ? "bg-[#2563eb] text-white hover:bg-[#3b82f6]" 
                : "text-[#444] hover:bg-[#eaeaea]"
              }`}
            title={tool.label}
          >
            {tool.icon}
          </Button>
        );
      })}
    </div>
  );
}
