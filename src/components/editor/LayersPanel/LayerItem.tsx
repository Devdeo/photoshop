// src/components/editor/LayersPanel/LayerItem.tsx
"use client";

import { useEditorStore } from "@/state/useEditorStore";
import type { AnyLayer, LayerMask, GroupLayer } from "@/core/document/types";
import { ensureBitmap } from "@/core/rendering/bitmapStore";
import { Eye, Folder, Type, Square, Image as ImageIcon, Waves, SlidersHorizontal, Shapes } from "lucide-react";

function LayerTypeIcon({ type }: { type: AnyLayer['type']}) {
  switch (type) {
    case 'raster': return <ImageIcon className="w-3 h-3" />;
    case 'vector': return <Shapes className="w-3 h-3" />;
    case 'text': return <Type className="w-3 h-3" />;
    case 'group': return <Folder className="w-3 h-3" />;
    case 'adjustment': return <SlidersHorizontal className="w-3 h-3" />;
    default: return <Square className="w-3 h-3" />;
  }
}

export function LayerItem({ layerId, depth }: { layerId: string, depth: number }) {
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
      ensureBitmap(maskBitmapId, w, h).data.fill(255);
    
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
            className={`flex items-center justify-between px-2 py-1 rounded cursor-pointer text-[11px] ${isActive ? "bg-neutral-800 text-neutral-50" : "hover:bg-neutral-900 text-neutral-300"}`}
            style={{ paddingLeft: `${depth * 12 + 8}px` }}
            onClick={() => setActiveLayer(layerId)}
          >
            <div className="flex items-center gap-2 truncate">
              <button onClick={(e) => {
                e.stopPropagation();
                const updatedLayer = { ...groupLayer, collapsed: !groupLayer.collapsed };
                setDocument({ ...document, layers: { ...document.layers, [layerId]: updatedLayer } });
              }}>
                {groupLayer.collapsed ? '▶' : '▼'}
              </button>
              <LayerTypeIcon type={layer.type} />
              <span className="truncate">{layer.name}</span>
            </div>
            <button onClick={(e) => { e.stopPropagation(); toggleLayerVisibility(layerId); }}>
              <Eye className={`w-3.5 h-3.5 ${layer.visible ? "text-neutral-300" : "text-neutral-700"}`} />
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
        className={`flex items-center justify-between px-2 py-1 rounded cursor-pointer text-[11px] ${isActive ? "bg-neutral-800 text-neutral-50" : "hover:bg-neutral-900 text-neutral-300"}`}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        onClick={() => setActiveLayer(layerId)}
      >
        <div className="flex items-center gap-2 truncate">
            <LayerTypeIcon type={layer.type} />
            <span className="truncate">{layer.name}</span>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={(e) => { e.stopPropagation(); toggleLayerVisibility(layerId); }}>
            <Eye className={`w-3.5 h-3.5 ${layer.visible ? "text-neutral-300" : "text-neutral-700"}`} />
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
              className={`text-[10px] px-1 rounded ${editingMaskLayerId === layerId ? "bg-indigo-500 text-black" : "bg-neutral-700 text-neutral-300"}`}
            >
              Mask
            </button>
          )}
        </div>
      </div>
    );
}
