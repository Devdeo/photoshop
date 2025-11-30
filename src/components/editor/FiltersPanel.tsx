// src/components/editor/FiltersPanel.tsx
"use client";

import { useState } from "react";
import { useEditorStore } from "@/state/useEditorStore";
import type { AnyLayer, RasterLayer } from "@/core/document/types";
import { getBitmap, setBitmap } from "@/core/rendering/bitmapStore";
import { applyBlur, applySharpen, applyNoise } from "@/core/filters/filters";
import { Label } from "../ui/label";
import { Slider } from "../ui/slider";
import { Button } from "../ui/button";

export default function FiltersPanel() {
  const document = useEditorStore((s) => s.document);
  const activeLayerId = useEditorStore((s) => s.activeLayerId);
  const setDocument = useEditorStore((s) => s.setDocument);
  const pushHistory = useEditorStore((s) => s.pushHistory);

  const [blurStrength, setBlurStrength] = useState(1);
  const [sharpenAmount, setSharpenAmount] = useState(1);
  const [noiseAmount, setNoiseAmount] = useState(0.1);

  if (!document || !activeLayerId) {
    return (
      <div className="text-xs text-muted-foreground">
        Select a raster layer to apply filters.
      </div>
    );
  }

  const layer = document.layers[activeLayerId] as AnyLayer;
  if (layer.type !== "raster") {
    return (
      <div className="text-xs text-muted-foreground">
        Filters work on raster layers only.
      </div>
    );
  }

  const raster = layer as RasterLayer;

  function applyFilter(kind: "blur" | "sharpen" | "noise") {
    const bmp = getBitmap(raster.bitmapId);
    if (!bmp) return;

    let result: ImageData;

    if (kind === "blur") {
      result = applyBlur(bmp, blurStrength);
      pushHistory("Blur filter");
    } else if (kind === "sharpen") {
      result = applySharpen(bmp, sharpenAmount);
      pushHistory("Sharpen filter");
    } else {
      result = applyNoise(bmp, noiseAmount);
      pushHistory("Noise filter");
    }

    setBitmap(raster.bitmapId, result);
    // touch document to trigger rerender
    setDocument({ ...document });
  }

  return (
    <div className="space-y-4">
      <div className="font-semibold text-sm">Filters</div>

      {/* Blur */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <Label className="text-xs">Blur</Label>
          <span className="text-muted-foreground">
            {blurStrength.toFixed(2)}
          </span>
        </div>
        <Slider
          min={0.2}
          max={2}
          step={0.1}
          value={[blurStrength]}
          onValueChange={(v) => setBlurStrength(v[0])}
        />
        <Button
          onClick={() => applyFilter("blur")}
          className="mt-1 w-full"
          size="sm"
          variant="secondary"
        >
          Apply Blur
        </Button>
      </div>

      {/* Sharpen */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <Label className="text-xs">Sharpen</Label>
          <span className="text-muted-foreground">
            {sharpenAmount.toFixed(2)}
          </span>
        </div>
        <Slider
          min={0.2}
          max={2}
          step={0.1}
          value={[sharpenAmount]}
          onValueChange={(v) => setSharpenAmount(v[0])}
        />
        <Button
          onClick={() => applyFilter("sharpen")}
          className="mt-1 w-full"
          size="sm"
          variant="secondary"
        >
          Apply Sharpen
        </Button>
      </div>

      {/* Noise */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <Label className="text-xs">Noise</Label>
          <span className="text-muted-foreground">
            {(noiseAmount * 100).toFixed(0)}%
          </span>
        </div>
        <Slider
          min={0}
          max={0.6}
          step={0.02}
          value={[noiseAmount]}
          onValueChange={(v) => setNoiseAmount(v[0])}
        />
        <Button
          onClick={() => applyFilter("noise")}
          className="mt-1 w-full"
          size="sm"
          variant="secondary"
        >
          Add Noise
        </Button>
      </div>
    </div>
  );
}
