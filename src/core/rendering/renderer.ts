// src/core/rendering/renderer.ts

import type { DocumentState, AnyLayer, VectorLayer, TextLayer, RasterLayer, LayerMask } from "@/core/document/types";
import { getBitmap } from "./bitmapStore";
import { getSelectionMask } from "../selection/selectionState";
import { drawMarchingAnts } from "../selection/marchingAnts";
import { applyAdjustments } from "@/core/adjustments/filterEngine";
import type { AdjustmentLayer } from "@/core/adjustments/adjustmentTypes";
import { applyMaskToBitmap } from "@/core/mask/maskEngine";
import { clearDirty, getDirtyRegion, markDirty } from "./dirtyTracker";
import { clearLayerCache, getLayerCache, setLayerCache } from "./cacheStore";
import { getDisplacement } from "../liquify/liquifyState";
import { applyLiquifyToBitmap } from "../liquify/liquifyEngine";

function renderLayerToCanvas(layer: AnyLayer, doc: DocumentState): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  canvas.width = doc.meta.width;
  canvas.height = doc.meta.height;

  ctx.globalAlpha = layer.opacity;

  const cx = layer.position.x + layer.size.width / 2;
  const cy = layer.position.y + layer.size.height / 2;
  ctx.translate(cx, cy);
  ctx.rotate(layer.rotation * (Math.PI / 180));
  ctx.translate(-cx, -cy);
  ctx.translate(layer.position.x, layer.position.y);

  if (layer.type === 'raster') {
    const rLayer = layer as RasterLayer;
    let bitmap = getBitmap(rLayer.bitmapId);

    if (bitmap) {
      if (doc.masks && rLayer.maskId && doc.masks[rLayer.maskId]) {
        const maskDef = doc.masks[rLayer.maskId] as LayerMask;
        bitmap = applyMaskToBitmap(bitmap, maskDef);
      }
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = bitmap.width;
      tempCanvas.height = bitmap.height;
      tempCanvas.getContext('2d')?.putImageData(bitmap, 0, 0);
      ctx.drawImage(tempCanvas, 0, 0, layer.size.width, layer.size.height);
    }
  } else if (layer.type === 'text') {
    const tLayer = layer as TextLayer;
    ctx.fillStyle = tLayer.color;
    ctx.font = `${tLayer.fontSize}px system-ui`;
    ctx.textAlign = tLayer.align;
    ctx.fillText(tLayer.text || 'Text', 0, tLayer.fontSize);
  } else if (layer.type === 'vector') {
    const vLayer = layer as VectorLayer;
    vLayer.shapes.forEach(shape => {
      if (shape.type === 'rect') {
        ctx.fillStyle = shape.fill;
        ctx.strokeStyle = shape.stroke;
        ctx.lineWidth = shape.strokeWidth;
        ctx.beginPath();
        ctx.rect(0, 0, vLayer.size.width, vLayer.size.height);
        ctx.fill();
        if (shape.strokeWidth > 0) ctx.stroke();
      }
    });
  }
  return canvas;
}

export function renderDocument(
  ctx: CanvasRenderingContext2D,
  doc: DocumentState,
  selectionPath: Path2D | null,
  time: number
) {
  const dirty = getDirtyRegion();
  if (!dirty && !getDisplacement()) {
    if (selectionPath) {
        // Redraw for marching ants animation
        markDirty(0, 0, doc.meta.width, doc.meta.height);
        renderDocument(ctx, doc, selectionPath, time);
    }
    return;
  };

  const { x1, y1, x2, y2 } = dirty || { x1: 0, y1: 0, x2: doc.meta.width, y2: doc.meta.height };
  const w = x2 - x1;
  const h = y2 - y1;

  if (w <= 0 || h <= 0) return;

  ctx.clearRect(x1, y1, w, h);

  const orderedLayers: AnyLayer[] = doc.layerOrder
    .map((id) => doc.layers[id])
    .filter(Boolean) as AnyLayer[];

  const adjustments: AdjustmentLayer[] = [];

  for (const layer of orderedLayers) {
    if (!layer.visible) {
      clearLayerCache(layer.id);
      continue;
    }
    if (layer.type === 'adjustment') {
      adjustments.push(layer as AdjustmentLayer);
      clearLayerCache(layer.id); // Adjustments affect all subsequent layers
      continue;
    }
    
    let cached = getLayerCache(layer.id);

    if (!cached) {
      const singleLayerCanvas = renderLayerToCanvas(layer, doc);

      if (adjustments.length > 0) {
          const adjCtx = singleLayerCanvas.getContext('2d')!;
          let bmp = adjCtx.getImageData(0, 0, singleLayerCanvas.width, singleLayerCanvas.height);
          adjustments.forEach(adj => {
              if (bmp) bmp = applyAdjustments(bmp, adj);
          });
          adjCtx.putImageData(bmp, 0, 0);
      }
      
      cached = singleLayerCanvas;
      setLayerCache(layer.id, cached);
    }
    
    const disp = getDisplacement();
    if (disp && layer.id === useEditorStore.getState().activeLayerId) {
      const liveCtx = cached.getContext('2d')!;
      let bmp = liveCtx.getImageData(0, 0, cached.width, cached.height);
      const liquified = applyLiquifyToBitmap(bmp, disp);
      ctx.putImageData(liquified, 0, 0);
    } else {
      ctx.drawImage(cached, x1, y1, w, h, x1, y1, w, h);
    }
  }

  clearDirty();

  if (selectionPath) {
    drawMarchingAnts(ctx, selectionPath, time);
  }
}
