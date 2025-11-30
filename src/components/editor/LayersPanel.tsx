
"use client";

import { useEditorStore } from "@/state/useEditorStore";
import type { AnyLayer, AdjustmentLayer } from "@/core/document/types";

export function LayersPanel() {
  const document = useEditorStore((s) => s.document);
  const activeLayerId = useEditorStore((s) => s.activeLayerId);
  const setActiveLayer = useEditorStore((s) => s.setActiveLayer);
  const toggleLayerVisibility = useEditorStore((s) => s.toggleLayerVisibility);
  const addLayer = useEditorStore((s) => s.addLayer);

  if (!document) {
    return <div className="text-muted-foreground text-xs">No document</div>;
  }

  const { layers, layerOrder, meta } = document;

  function handleAddLayer() {
    const id = "layer-" + crypto.randomUUID().slice(0, 6);
    const newLayer: AnyLayer = {
      id,
      name: `Layer ${Object.keys(layers).length + 1}`,
      type: "raster",
      visible: true,
      opacity: 1,
      blendMode: "normal",
      bitmapId: "placeholder",
      position: { x: 0, y: 0 },
      size: { width: meta.width, height: meta.height },
      rotation: 0,
    };
    addLayer(newLayer);
    setActiveLayer(id);
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="font-semibold text-sm">Layers</div>
        <div className="flex gap-2">
        <button
          onClick={handleAddLayer}
          className="px-2 py-1 rounded bg-secondary text-secondary-foreground text-xs hover:bg-accent"
        >
          + Layer
        </button>
        <button
          onClick={() => {
            const id = "adj-" + crypto.randomUUID().slice(0, 6);
            const adj: any = {
              id,
              type: "adjustment",
              name: "Adjustments",
              visible: true,
              opacity: 1,
              blendMode: "normal",
              position: { x: 0, y: 0 },
              size: { width: 0, height: 0},
              rotation: 0,
              brightness: 0,
              contrast: 0,
              exposure: 0,
              saturation: 0,
            };
            addLayer(adj as AnyLayer);
            setActiveLayer(id);
          }}
          className="px-2 py-1 rounded bg-secondary text-secondary-foreground text-xs hover:bg-accent"
        >
          + Adjustment
        </button>
        </div>
      </div>

      {/* Layers list */}
      <div className="flex-1 overflow-y-auto space-y-1">
        {[...layerOrder].reverse().map((id) => {
          const layer = layers[id];
          if (!layer) return null;
          const isActive = activeLayerId === id;

          return (
            <div
              key={id}
              className={`flex items-center justify-between px-2 py-1 rounded cursor-pointer text-xs
                ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-accent"
                }`}
              onClick={() => setActiveLayer(id)}
            >
              <span>{layer.name}</span>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleLayerVisibility(id);
                }}
              >
                {layer.visible ? "👁" : "🚫"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
