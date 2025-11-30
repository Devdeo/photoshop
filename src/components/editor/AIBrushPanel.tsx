// src/components/editor/AIBrushPanel.tsx
"use client";

import { useBrushSettings } from "@/state/useBrushSettings";
import { Label } from "../ui/label";
import { Slider } from "../ui/slider";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { useState } from "react";
import { useEditorStore } from "@/state/useEditorStore";

export default function AIBrushPanel() {
  const { size, hardness, setSize, setHardness } = useBrushSettings();
  const [prompt, setPrompt] = useState("");
  const activeTool = useEditorStore(s => s.activeTool);
  
  const toolName = {
    'aiRemoveBrush': 'Magic Remove',
    'aiFillBrush': 'Smart Fill',
    'aiDetailBrush': 'Enhance Detail',
    'aiPortraitBrush': 'Portrait Retouch',
    'aiBlurBrush': 'Depth Blur',
    'aiStyleBrush': 'Style Transfer',
    'aiRefineBrush': 'Refine Edge',
  }[activeTool] || 'AI Brush';

  const showPrompt = activeTool === 'aiFillBrush' || activeTool === 'aiStyleBrush';

  return (
    <div className="space-y-4">
      <div className="font-semibold text-sm text-neutral-300">{toolName}</div>

      <div className="space-y-2">
        <Label className="text-xs text-neutral-400">
          Brush Size: {size}px
        </Label>
        <Slider
          min={10}
          max={300}
          step={1}
          value={[size]}
          onValueChange={(v) => setSize(v[0])}
        />
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-neutral-400">
          Hardness: {(hardness * 100).toFixed(0)}%
        </Label>
        <Slider
          min={0}
          max={1}
          step={0.01}
          value={[hardness]}
          onValueChange={(v) => setHardness(v[0])}
        />
      </div>

      {showPrompt && (
        <div className="space-y-2">
            <Label className="text-xs text-neutral-400">
                Prompt
            </Label>
            <Textarea 
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="e.g., 'a field of flowers'"
                rows={3}
                className="text-xs"
            />
        </div>
      )}

      <Button variant="primary" className="w-full">
        Apply
      </Button>
      <p className="text-[10px] text-neutral-500 text-center">
        Paint on the canvas to select an area, then click Apply.
      </p>

    </div>
  );
}
