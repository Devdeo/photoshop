
"use client";

import { useEditorStore } from "@/state/useEditorStore";
import type { AnyLayer, LayerMask, GroupLayer } from "@/core/document/types";
import { ensureBitmap } from "@/core/rendering/bitmapStore";
import { useState } from "react";

function LayerItem({ layerId, depth }: { layerId: string, depth: number }) {
    const document = useEditorStore((s) => s.document);
    const activeLayerId = useEditorStore((s) => s.activeLayerId);
    const editingMaskLayerId = useEditorStore((s) => s.editingMaskLayerId);
    const { 
      setActiveLayer, 
      toggleLayerVisibility, 
      setEditingMaskLayer,
      setDocument 
    } = useEditorStore.getState();

    if (!document) return null;
    const layer = document.layers[layerId] as AnyLayer;
    if (!layer) return null;

    const isActive = activeLayerId === layerId;

    function handleToggleMask() {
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

    if (layer.type === 'group') {
      const groupLayer = layer as GroupLayer;
      return (
        <div>
          <div
            className={`flex items-center justify-between px-2 py-1 rounded cursor-pointer text-xs ${isActive ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}
            style={{ paddingLeft: `${depth * 12 + 8}px` }}
            onClick={() => setActiveLayer(layerId)}
          >
            <div className="flex items-center gap-2">
              <button onClick={(e) => {
                e.stopPropagation();
                const updatedLayer = { ...groupLayer, collapsed: !groupLayer.collapsed };
                setDocument({ ...document, layers: { ...document.layers, [layerId]: updatedLayer } });
              }}>
                {groupLayer.collapsed ? '▶' : '▼'}
              </button>
              <span>{layer.name}</span>
            </div>
            <button onClick={(e) => { e.stopPropagation(); toggleLayerVisibility(layerId); }}>
              {layer.visible ? "👁" : "🚫"}
            </button>
          </div>
          {!groupLayer.collapsed && groupLayer.childrenIds.map(childId => (
            <LayerItem key={childId} layerId={childId} depth={depth + 1} />
          ))}
        </div>
      );
    }
    
    return (
      <div
        className={`flex items-center justify-between px-2 py-1 rounded cursor-pointer text-xs ${isActive ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        onClick={() => setActiveLayer(layerId)}
      >
        <span>{layer.name}</span>

        <div className="flex items-center gap-2">
          <button onClick={(e) => { e.stopPropagation(); toggleLayerVisibility(layerId); }}>
            {layer.visible ? "👁" : "🚫"}
          </button>
          <button onClick={(e) => { e.stopPropagation(); handleToggleMask(); }} className="text-xs">
            🎭
          </button>
          {layer.maskId && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEditingMaskLayer(editingMaskLayerId === layerId ? null : layerId);
              }}
              className={`text-[10px] px-1 rounded ${editingMaskLayerId === layerId ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}
            >
              edit mask
            </button>
          )}
        </div>
      </div>
    );
}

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
            id, name: `Layer ${Object.keys(document.layers).length + 1}`,
            type: "raster", visible: true, opacity: 1, blendMode: "normal",
            bitmapId: "placeholder", position: { x: 0, y: 0 },
            size: { width: document.meta.width, height: document.meta.height }, rotation: 0,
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
