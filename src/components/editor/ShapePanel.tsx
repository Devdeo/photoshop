"use client";

import { useEditorStore } from "@/state/useEditorStore";
import { Label } from "../ui/label";
import { Input } from "../ui/input";

export default function ShapePanel() {
  const doc = useEditorStore((s) => s.document);
  const id = useEditorStore((s) => s.activeLayerId);
  const setDocument = useEditorStore((s) => s.setDocument);

  if (!doc || !id) return null;
  const layer = doc.layers[id] as any;
  if (layer.type !== "vector") return null;

  function update(key: string, value: any) {
    const newLayers = { ...doc!.layers, [id!]: { ...layer, [key]: value } };
    setDocument({ ...doc!, layers: newLayers });
  }

  return (
    <div className="space-y-4 p-3 text-xs">
      <div className="font-semibold text-sm">Shape</div>

      <div>
        <Label className="block mb-1">Fill</Label>
        <Input
          type="color"
          value={layer.fill ?? "#ffffff"}
          onChange={(e) => update("fill", e.target.value)}
          className="w-full"
        />
      </div>

      <div>
        <Label className="block mb-1">Stroke</Label>
        <Input
          type="color"
          value={layer.stroke}
          onChange={(e) => update("stroke", e.target.value)}
          className="w-full"
        />
      </div>

      <div>
        <Label className="block mb-1">Stroke Width</Label>
        <Input
          type="range"
          min={0}
          max={40}
          value={layer.strokeWidth}
          onChange={(e) => update("strokeWidth", Number(e.target.value))}
          className="w-full"
        />
      </div>
    </div>
  );
}
