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
  
  const filters = layer.filters ?? {};

  function update(filterName: string, prop: string, value: any) {
    const newFilters = {
      ...filters,
      [filterName]: {
        ...(filters[filterName as keyof typeof filters] || {}),
        enabled: true,
        [prop]: value,
      }
    };
    const newLayers = { ...document!.layers, [activeLayerId!]: { ...layer, filters: newFilters } };
    setDocument({ ...document!, layers: newLayers });
  }

  function toggle(filterName: string) {
    const currentFilter = filters[filterName as keyof typeof filters] || { enabled: false };
    const newFilters = {
      ...filters,
      [filterName]: { ...currentFilter, enabled: !currentFilter.enabled }
    };
    const newLayers = { ...document!.layers, [activeLayerId!]: { ...layer, filters: newFilters } };
    setDocument({ ...document!, layers: newLayers });
  }


  return (
    <div className="space-y-4">
      <div className="font-semibold text-sm">Filters</div>
      
      {/* Gaussian Blur */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <Label className="text-xs">Gaussian Blur</Label>
          <input type="checkbox" checked={filters.gaussian?.enabled ?? false} onChange={() => toggle("gaussian")} />
        </div>
        {filters.gaussian?.enabled && (
          <Slider
            min={0} max={40} step={0.5}
            value={[filters.gaussian?.radius ?? 8]}
            onValueChange={(v) => update("gaussian", "radius", v[0])}
          />
        )}
      </div>

      {/* Motion Blur */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <Label className="text-xs">Motion Blur</Label>
          <input type="checkbox" checked={filters.motion?.enabled ?? false} onChange={() => toggle("motion")} />
        </div>
        {filters.motion?.enabled && (
          <>
            <Label className="text-xs">Angle</Label>
            <Slider
              min={0} max={360}
              value={[filters.motion?.angle ?? 0]}
              onValueChange={(v) => update("motion", "angle", v[0])}
            />
            <Label className="text-xs">Distance</Label>
            <Slider
              min={0} max={100}
              value={[filters.motion?.distance ?? 10]}
              onValueChange={(v) => update("motion", "distance", v[0])}
            />
          </>
        )}
      </div>

      {/* Box Blur */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <Label className="text-xs">Box Blur</Label>
          <input type="checkbox" checked={filters.box?.enabled ?? false} onChange={() => toggle("box")} />
        </div>
        {filters.box?.enabled && (
          <Slider
            min={0} max={30}
            value={[filters.box?.size ?? 5]}
            onValueChange={(v) => update("box", "size", v[0])}
          />
        )}
      </div>

    </div>
  );
}
