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
      <div className="font-semibold text-sm">Brush Settings</div>

      <div className="space-y-2">
        <Label htmlFor="color-picker" className="text-xs">
          Color
        </Label>
        <div className="flex items-center gap-2">
          <Input
            id="color-picker"
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="w-10 h-10 p-1 bg-card border-border"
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
        <Label htmlFor="size-slider" className="text-xs">
          Size: {size}px
        </Label>
        <Slider
          id="size-slider"
          min={1}
          max={200}
          step={1}
          value={[size]}
          onValueChange={(v) => setSize(v[0])}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="hardness-slider" className="text-xs">
          Hardness: {(hardness * 100).toFixed(0)}%
        </Label>
        <Slider
          id="hardness-slider"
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
