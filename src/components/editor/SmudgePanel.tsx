
"use client";

import { useBrushSettings } from "@/state/useBrushSettings";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export default function SmudgePanel() {
  const {
    size,
    hardness,
    smudgeStrength,
    setSize,
    setHardness,
    setSmudgeStrength,
  } = useBrushSettings();

  return (
    <div className="space-y-4 p-2">
      <div className="font-semibold text-sm">Smudge</div>

      <div className="space-y-2">
        <Label className="text-xs">Brush Size: {size}</Label>
        <Slider
          min={5}
          max={200}
          value={[size]}
          onValueChange={(v) => setSize(v[0])}
        />
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Hardness: {(hardness * 100).toFixed(0)}%</Label>
        <Slider
          min={0}
          max={1}
          step={0.05}
          value={[hardness]}
          onValueChange={(v) => setHardness(v[0])}
        />
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Smudge Strength: {(smudgeStrength * 100).toFixed(0)}%</Label>
        <Slider
          min={0.05}
          max={1}
          step={0.05}
          value={[smudgeStrength]}
          onValueChange={(v) => setSmudgeStrength(v[0])}
        />
      </div>
    </div>
  );
}
