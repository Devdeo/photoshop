// src/components/editor/FiltersPanel.tsx
"use client";

import { useEditorStore } from "@/state/useEditorStore";
import type { AnyLayer } from "@/core/document/types";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";

export default function FiltersPanel() {
  const document = useEditorStore((s) => s.document);
  const activeLayerId = useEditorStore((s) => s.activeLayerId);
  const setDocument = useEditorStore((s) => s.setDocument);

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
          <Checkbox checked={filters.gaussian?.enabled ?? false} onCheckedChange={() => toggle("gaussian")} />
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
          <Checkbox checked={filters.motion?.enabled ?? false} onCheckedChange={() => toggle("motion")} />
        </div>
        {filters.motion?.enabled && (
          <>
            <Label className="text-xs">Angle: {filters.motion?.angle?.toFixed(0) ?? 0}°</Label>
            <Slider
              min={0} max={360}
              value={[filters.motion?.angle ?? 0]}
              onValueChange={(v) => update("motion", "angle", v[0])}
            />
            <Label className="text-xs">Distance: {filters.motion?.distance?.toFixed(0) ?? 10}px</Label>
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
          <Checkbox checked={filters.box?.enabled ?? false} onCheckedChange={() => toggle("box")} />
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
