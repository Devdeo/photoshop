// src/components/editor/LayersPanel/LayersPanel.tsx
"use client";

import { useEditorStore } from "@/state/useEditorStore";
import type { AnyLayer, GroupLayer } from "@/core/document/types";
import { LayerItem } from './LayerItem';

export function LayersPanel() {
  const document = useEditorStore((s) => s.document);
  const { addLayer, setActiveLayer } = useEditorStore.getState();

  if (!document) {
    return <div className="text-muted-foreground text-xs">No document</div>;
  }

  function handleAddLayer(type: 'raster' | 'adjustment' | 'group') {
    const id = `${type}-` + crypto.randomUUID().slice(0, 6);
    let newLayer: AnyLayer;

    if (type === 'raster') {
        newLayer = {
            id, name: `Layer ${Object.keys(document!.layers).length + 1}`,
            type: "raster", visible: true, opacity: 1, blendMode: "normal",
            bitmapId: "placeholder", position: { x: 0, y: 0 },
            size: { width: document!.meta.width, height: document!.meta.height }, rotation: 0,
            styles: {},
        };
    } else if (type === 'adjustment') {
        newLayer = {
            id, type: "adjustment", name: "Adjustments",
            visible: true, opacity: 1, blendMode: "normal",
            position: { x: 0, y: 0 }, size: { width: 0, height: 0}, rotation: 0,
            brightness: 0, contrast: 0, exposure: 0, saturation: 0,
        } as AnyLayer;
    } else { // group
        newLayer = {
            id, type: "group", name: "Group",
            visible: true, opacity: 1, blendMode: "normal",
            position: { x: 0, y: 0 }, size: { width: 0, height: 0 }, rotation: 0,
            childrenIds: [], collapsed: false,
            styles: {},
        } as GroupLayer;
    }

    addLayer(newLayer);
    setActiveLayer(id);
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="font-semibold text-sm">Layers</div>
        <div className="flex gap-2">
            <button onClick={() => handleAddLayer('raster')} className="px-2 py-1 rounded bg-secondary text-secondary-foreground text-xs hover:bg-accent">
                + Layer
            </button>
            <button onClick={() => handleAddLayer('adjustment')} className="px-2 py-1 rounded bg-secondary text-secondary-foreground text-xs hover:bg-accent">
                + Adj
            </button>
             <button onClick={() => handleAddLayer('group')} className="px-2 py-1 rounded bg-secondary text-secondary-foreground text-xs hover:bg-accent">
                + Group
            </button>
        </div>
      </div>

      {/* Layers list */}
      <div className="flex-1 overflow-y-auto space-y-1">
        {[...document.layerOrder].reverse().map((id) => (
          <LayerItem key={id} layerId={id} depth={0} />
        ))}
      </div>
    </div>
  );
}
