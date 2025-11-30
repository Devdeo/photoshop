// src/components/editor/BrushPanel.tsx
"use client";

import { useBrushSettings } from "@/state/useBrushSettings";
import { Label } from "../ui/label";
import { Slider } from "../ui/slider";
import { Input } from "../ui/input";

export function BrushPanel() {
  const { color, size, hardness, setColor, setSize, setHardness } =
    useBrushSettings();

  return (
    <div className="space-y-4">
      <div className="font-semibold text-sm text-neutral-300">Brush Settings</div>

      <div className="space-y-2">
        <Label className="text-xs text-neutral-400">
          Color
        </Label>
        <div className="flex items-center gap-2">
          <Input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="w-10 h-10 p-1 bg-neutral-900 border-neutral-700"
          />
          <Input
            type="text"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="flex-1"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-neutral-400">
          Size: {size}px
        </Label>
        <Slider
          min={1}
          max={200}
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
    </div>
  );
}
