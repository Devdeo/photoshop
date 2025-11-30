"use client";

import { LiquifyMode } from "@/core/tools/liquify/liquifyBrush";
import { useState } from "react";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { Slider } from "../ui/slider";

export default function LiquifyPanel() {
  const [size, setSize] = useState(80);
  const [mode, setMode] = useState(LiquifyMode.PUSH);

  return (
    <div className="space-y-4">
      <div className="font-semibold text-sm">Liquify</div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        {Object.values(LiquifyMode).map((m) => (
          <Button
            key={m}
            onClick={() => setMode(m)}
            variant={mode === m ? "default" : "secondary"}
            size="sm"
            className="capitalize"
          >
            {m}
          </Button>
        ))}
      </div>

      <div className="space-y-2">
        <Label className="text-xs">
          Brush Size: {size}
        </Label>
        <Slider
          min={20}
          max={200}
          value={[size]}
          onValueChange={(v) => setSize(v[0])}
        />
      </div>
    </div>
  );
}
