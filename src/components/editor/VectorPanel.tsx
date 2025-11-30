"use client";

import { useEditorStore } from "@/state/useEditorStore";
import type { VecLayer } from "@/core/vector/vecTypes";
import { Label } from "../ui/label";
import { Input } from "../ui/input";

export default function VectorPanel() {
  const document = useEditorStore((s) => s.document);
  const activeLayerId = useEditorStore((s) => s.activeLayerId);
  const setDocument = useEditorStore((s) => s.setDocument);

  if (!document || !activeLayerId) return null;

  const layer = document.layers[activeLayerId];
  if (layer.type !== "vector") return null;

  const vecLayer = layer as VecLayer;

  function update(key: keyof VecLayer, value: any) {
    if (!document) return;
    const updatedLayer = { ...vecLayer, [key]: value };
    setDocument({
      ...document,
      layers: { ...document.layers, [activeLayerId!]: updatedLayer },
    });
  }

  return (
    <div className="space-y-4 p-2">
      <div className="font-semibold text-sm">Vector Layer</div>

      <div className="space-y-2">
        <Label className="text-xs">Stroke Color</Label>
        <Input
          type="color"
          value={vecLayer.stroke || "#000000"}
          onChange={(e) => update("stroke", e.target.value)}
          className="w-full h-8"
        />
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Fill Color</Label>
        <Input
          type="color"
          value={vecLayer.fill ?? "#ffffff"}
          onChange={(e) => update("fill", e.target.value)}
          className="w-full h-8"
        />
      </div>

      <div className="space-y-2">
        <Label className="text-xs">Stroke Width</Label>
        <Input
          type="range"
          min={1}
          max={40}
          value={vecLayer.strokeWidth || 1}
          onChange={(e) => update("strokeWidth", Number(e.target.value))}
          className="w-full"
        />
      </div>
    </div>
  );
}
