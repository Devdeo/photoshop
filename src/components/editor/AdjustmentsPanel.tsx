
"use client";

import { useEditorStore } from "@/state/useEditorStore";
import type { AdjustmentLayer } from "@/core/adjustments/adjustmentTypes";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export default function AdjustmentsPanel() {
  const doc = useEditorStore((s) => s.document);
  const activeLayerId = useEditorStore((s) => s.activeLayerId);
  const setDocument = useEditorStore((s) => s.setDocument);

  if (!doc || !activeLayerId) return null;

  const layer = doc.layers[activeLayerId] as any;
  if (layer.type !== "adjustment") {
    return <div className="text-xs text-muted-foreground">Select an adjustment layer.</div>;
  }

  const adjLayer = layer as AdjustmentLayer;

  function update(values: Partial<AdjustmentLayer>) {
    const updated = { ...layer, ...values };
    const newDoc = {
      ...doc,
      layers: { ...doc.layers, [activeLayerId]: updated },
    };
    setDocument(newDoc);
  }

  const slider = (name: keyof AdjustmentLayer, label: string) => {
    if (typeof adjLayer[name] !== 'number') return null;
    return (
      <div className="space-y-2">
        <Label className="text-xs">
          {label}: {Number(adjLayer[name]).toFixed(2)}
        </Label>
        <Slider
          min={-1}
          max={1}
          step={0.01}
          value={[adjLayer[name] as number]}
          onValueChange={(v) => update({ [name]: v[0] })}
        />
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="font-semibold text-sm">Adjustments</div>
      {slider("brightness", "Brightness")}
      {slider("contrast", "Contrast")}
      {slider("exposure", "Exposure")}
      {slider("saturation", "Saturation")}
    </div>
  );
}
