// src/components/editor/LayersPanel/LayersPanel.tsx
"use client";

import { useEditorStore } from "@/state/useEditorStore";
import type { AnyLayer, GroupLayer } from "@/core/document/types";
import { LayerItem } from './LayerItem';
import { Button } from "@/components/ui/button";
import { Folder, Image as ImageIcon, SlidersHorizontal } from "lucide-react";

export function LayersPanel() {
  const document = useEditorStore((s) => s.document);
  const { addLayer, setActiveLayer } = useEditorStore.getState();

  if (!document) {
    return <div className="text-muted-foreground text-xs p-3">No document</div>;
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
            styles: {}, filters: {}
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
            styles: {}, filters: {}
        } as GroupLayer;
    }

    addLayer(newLayer);
    setActiveLayer(id);
  }

  return (
    <div className="h-full flex flex-col bg-neutral-950 border-l border-neutral-800">
      {/* Header */}
      <div className="px-3 py-2 border-b border-neutral-800 text-xs font-semibold text-neutral-300 flex items-center justify-between">
        Layers
      </div>
      
      {/* Layers list */}
      <div className="flex-1 overflow-y-auto space-y-1 p-1">
        {[...document.layerOrder].reverse().map((id) => (
          <LayerItem key={id} layerId={id} depth={0} />
        ))}
      </div>
      
      {/* Footer */}
      <div className="p-2 border-t border-neutral-800 flex justify-end gap-1">
          <Button onClick={() => handleAddLayer('raster')} variant="secondary" size="icon" title="New Layer">
              <ImageIcon className="w-4 h-4" />
          </Button>
          <Button onClick={() => handleAddLayer('adjustment')} variant="secondary" size="icon" title="New Adjustment Layer">
              <SlidersHorizontal className="w-4 h-4" />
          </Button>
           <Button onClick={() => handleAddLayer('group')} variant="secondary" size="icon" title="New Group">
              <Folder className="w-4 h-4" />
          </Button>
      </div>
    </div>
  );
}
