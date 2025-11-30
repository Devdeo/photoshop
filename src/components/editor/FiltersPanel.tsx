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
    <div className="p-3 text-xs text-neutral-200 space-y-4">
      <h2 className="text-sm font-semibold">Filters</h2>
      
      {/* Gaussian Blur */}
      <div className="border-b border-neutral-800 pb-3">
        <div className="flex items-center justify-between mb-2">
          <Label>Gaussian Blur</Label>
          <Checkbox checked={filters.gaussian?.enabled ?? false} onCheckedChange={() => toggle("gaussian")} />
        </div>
        {filters.gaussian?.enabled && (
          <div className="space-y-3">
            <Label className="text-neutral-400">Radius</Label>
            <Slider
              min={0} max={40} step={0.5}
              value={[filters.gaussian?.radius ?? 8]}
              onValueChange={(v) => update("gaussian", "radius", v[0])}
            />
          </div>
        )}
      </div>

      {/* Motion Blur */}
      <div className="border-b border-neutral-800 pb-3">
        <div className="flex items-center justify-between mb-2">
          <Label>Motion Blur</Label>
          <Checkbox checked={filters.motion?.enabled ?? false} onCheckedChange={() => toggle("motion")} />
        </div>
        {filters.motion?.enabled && (
          <div className="space-y-3">
            <div>
              <Label className="text-neutral-400">Angle</Label>
              <Slider
                min={0} max={360}
                value={[filters.motion?.angle ?? 0]}
                onValueChange={(v) => update("motion", "angle", v[0])}
              />
            </div>
            <div>
              <Label className="text-neutral-400">Distance</Label>
              <Slider
                min={0} max={100}
                value={[filters.motion?.distance ?? 10]}
                onValueChange={(v) => update("motion", "distance", v[0])}
              />
            </div>
          </div>
        )}
      </div>

      {/* Box Blur */}
      <div className="border-b border-neutral-800 pb-3">
        <div className="flex items-center justify-between mb-2">
          <Label>Box Blur</Label>
          <Checkbox checked={filters.box?.enabled ?? false} onCheckedChange={() => toggle("box")} />
        </div>
        {filters.box?.enabled && (
          <div className="space-y-3">
            <Label className="text-neutral-400">Size</Label>
            <Slider
              min={0} max={30}
              value={[filters.box?.size ?? 5]}
              onValueChange={(v) => update("box", "size", v[0])}
            />
          </div>
        )}
      </div>

    </div>
  );
}
