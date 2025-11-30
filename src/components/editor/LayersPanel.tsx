
"use client";

import { useEditorStore } from "@/state/useEditorStore";
import type { AnyLayer, LayerMask } from "@/core/document/types";
import { ensureBitmap } from "@/core/rendering/bitmapStore";

export function LayersPanel() {
  const document = useEditorStore((s) => s.document);
  const activeLayerId = useEditorStore((s) => s.activeLayerId);
  const setActiveLayer = useEditorStore((s) => s.setActiveLayer);
  const toggleLayerVisibility = useEditorStore((s) => s.toggleLayerVisibility);
  const addLayer = useEditorStore((s) => s.addLayer);
  const editingMaskLayerId = useEditorStore((s) => s.editingMaskLayerId);
  const setEditingMaskLayer = useEditorStore((s) => s.setEditingMaskLayer);
  const setDocument = useEditorStore((s) => s.setDocument);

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

  function handleToggleMask(layerId: string) {
    const doc = document;
    if (!doc) return;
  
    const layer = doc.layers[layerId] as AnyLayer;
    const masks = doc.masks ?? {};
  
    // remove mask
    if (layer.maskId && masks[layer.maskId]) {
      const newMasks = { ...masks };
      delete newMasks[layer.maskId];
  
      const updatedLayer: AnyLayer = { ...layer };
      delete (updatedLayer as any).maskId;
  
      setDocument({
        ...doc,
        masks: newMasks,
        layers: { ...doc.layers, [layerId]: updatedLayer },
      });
      return;
    }
  
    // add mask
    const maskId = "mask-" + crypto.randomUUID().slice(0, 6);
  
    const maskBitmapId = "mask-bitmap-" + maskId;
    const w = doc.meta.width;
    const h = doc.meta.height;
    const imageData = new ImageData(w, h);
    imageData.data.fill(255);
    ensureBitmap(maskBitmapId, w, h);
  
    const maskDef: LayerMask = {
      id: maskId,
      bitmapId: maskBitmapId,
    };
  
    const newMasks = {
      ...masks,
      [maskId]: maskDef,
    };
  
    const updatedLayer: AnyLayer = {
      ...layer,
      maskId,
    };
  
    setDocument({
      ...doc,
      masks: newMasks,
      layers: { ...doc.layers, [layerId]: updatedLayer },
    });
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

              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLayerVisibility(id);
                  }}
                >
                  {layer.visible ? "👁" : "🚫"}
                </button>
                <button
                    onClick={(e) => {
                    e.stopPropagation();
                    handleToggleMask(id);
                    }}
                    className="text-xs"
                >
                    🎭
                </button>
                {layer.maskId && (
                    <button
                    onClick={(e) => {
                        e.stopPropagation();
                        setEditingMaskLayer(editingMaskLayerId === id ? null : id);
                    }}
                    className={`text-[10px] px-1 rounded ${
                        editingMaskLayerId === id
                        ? "bg-accent text-accent-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                    >
                    edit mask
                    </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
