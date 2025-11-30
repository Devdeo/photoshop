// src/core/rendering/renderer.ts

import type { DocumentState, AnyLayer, TextLayer, RasterLayer, LayerMask, GroupLayer, SmartObjectLayer, VecLayer } from "@/core/document/types";
import { getBitmap } from "./bitmapStore";
import { drawMarchingAnts } from "../selection/marchingAnts";
import { applyAdjustments } from "@/core/adjustments/filterEngine";
import type { AdjustmentLayer } from "@/core/adjustments/adjustmentTypes";
import { applyMaskToBitmap } from "@/core/mask/maskEngine";
import { clearDirty, getDirtyRegion, markDirty } from "@/core/rendering/dirtyTracker";
import { clearLayerCache, getLayerCache, setLayerCache } from "@/core/rendering/cacheStore";
import { getDisplacement } from "@/core/tools/liquify/liquifyState";
import { applyLiquifyToBitmap } from "@/core/liquify/liquifyEngine";
import { renderVectorLayer } from "../vector/renderPath";
import { useEditorStore } from "@/state/useEditorStore";
import { gaussianBlur } from "../filters/gaussian";
import { motionBlur } from "../filters/motion";
import { boxBlur } from "../filters/box";
import { applyLayerStyles } from "./applyLayerStyles";

function applyFilters(canvas: HTMLCanvasElement, layer: AnyLayer): HTMLCanvasElement {
  const filters = layer.filters;
  if (!filters) return canvas;

  if (filters.gaussian?.enabled) {
    gaussianBlur(canvas, filters.gaussian.radius);
  }
  if (filters.motion?.enabled) {
    motionBlur(canvas, filters.motion.angle, filters.motion.distance);
  }
  if (filters.box?.enabled) {
    boxBlur(canvas, filters.box.size);
  }
  return canvas;
}

async function renderLayerContents(ctx: CanvasRenderingContext2D, layer: AnyLayer, doc: DocumentState, outlineOnly = false) {
  if (layer.type === 'group') return;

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
  } else if (layer.type === "text") {
    const t = layer as TextLayer;
    const lines = (t.text || "").split("\n");
  
    const fontDesc = `${t.fontStyle} ${t.fontWeight} ${t.fontSize}px ${t.fontFamily}`;
    ctx.font = fontDesc;
    ctx.textAlign = t.align;
    ctx.textBaseline = "top";
    ctx.fillStyle = t.color;
  
    const lineHeightPx = t.fontSize * t.lineHeight;
  
    let x = 0;
    if (t.align === "center") x = t.size.width / 2;
    if (t.align === "right") x = t.size.width;
  
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
  
      if (t.letterSpacing === 0) {
        ctx.fillText(line, x, i * lineHeightPx);
      } else {
        // manual letter spacing
        const textWidth = ctx.measureText(line).width + (line.length - 1) * t.letterSpacing;
        let startX = x;
        if (t.align === 'center') {
          startX = x - textWidth / 2;
        } else if (t.align === 'right') {
          startX = x - textWidth;
        }

        let cursorX = startX;
        const chars = line.split("");
        chars.forEach((ch) => {
          ctx.fillText(ch, cursorX, i * lineHeightPx);
          const w = ctx.measureText(ch).width;
          cursorX += w + t.letterSpacing;
        });
      }
    }
  } else if (layer.type === 'vector') {
    renderVectorLayer(ctx, layer as VecLayer);
  } else if (layer.type === 'smartobject') {
    const soLayer = layer as SmartObjectLayer;
    let cachedSO = getLayerCache(soLayer.id + '-so-render');
    if (!cachedSO) {
        const tempCanvas = await renderDocumentToCanvas(soLayer.sourceDoc);
        cachedSO = tempCanvas;
        setLayerCache(soLayer.id + '-so-render', cachedSO);
    }
    ctx.drawImage(cachedSO, 0, 0, soLayer.size.width, soLayer.size.height);
  }
}

async function renderLayerToCanvas(layer: AnyLayer, doc: DocumentState): Promise<HTMLCanvasElement | null> {
  if (layer.type === 'group') return null;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  
  canvas.width = doc.meta.width;
  canvas.height = doc.meta.height;
  
  const drawFn = async (c: CanvasRenderingContext2D, outlineOnly = false) => {
      // Don't apply opacity here, it's part of the compositing stage
      // c.globalAlpha = layer.opacity;

      const cx = layer.position.x + layer.size.width / 2;
      const cy = layer.position.y + layer.size.height / 2;
      c.translate(cx, cy);
      c.rotate(layer.rotation * (Math.PI / 180));
      c.translate(-cx, -cy);
      
      c.translate(layer.position.x, layer.position.y);
      await renderLayerContents(c, layer, doc, outlineOnly);
  }

  await applyLayerStyles(ctx, layer, drawFn);

  return canvas;
}

async function renderDocumentToCanvas(doc: DocumentState): Promise<HTMLCanvasElement> {
    const canvas = document.createElement("canvas");
    canvas.width = doc.meta.width;
    canvas.height = doc.meta.height;
    const ctx = canvas.getContext('2d')!;
    await renderDocument(ctx, doc, null, 0);
    return canvas;
}

export async function renderDocument(
  ctx: CanvasRenderingContext2D,
  doc: DocumentState,
  selectionPath: Path2D | null,
  time: number
) {
  const dirty = getDirtyRegion();
  const activeTool = useEditorStore.getState().activeTool;
  const isAnimating = activeTool === 'lasso' || !!selectionPath;

  if (!dirty && !isAnimating && !getDisplacement()) {
    return;
  }

  const { x1, y1, x2, y2 } = dirty || { x1: 0, y1: 0, x2: doc.meta.width, y2: doc.meta.height };
  const w = x2 - x1;
  const h = y2 - y1;

  if (w <= 0 || h <= 0) return;

  ctx.clearRect(x1, y1, w, h);
  
  // Fill background
  ctx.fillStyle = "#fff";
  ctx.fillRect(x1, y1, w, h);


  const orderedLayers: AnyLayer[] = [];
  function flattenLayers(layerIds: string[]) {
      for (const id of layerIds) {
          const layer = doc.layers[id];
          if (!layer || !layer.visible) continue;

          orderedLayers.push(layer);
          if (layer.type === 'group' && !(layer as GroupLayer).collapsed) {
              flattenLayers((layer as GroupLayer).childrenIds.slice().reverse());
          }
      }
  }
  flattenLayers([...doc.layerOrder].reverse());


  const adjustments: AdjustmentLayer[] = [];

  for (const layer of orderedLayers) {
    if (!layer.visible) {
      clearLayerCache(layer.id);
      continue;
    }
    if (layer.type === 'adjustment') {
      adjustments.push(layer as AdjustmentLayer);
      // Adjustments affect all subsequent layers, so we need to clear their cache
      orderedLayers.forEach(l => {
        if (doc.layerOrder.indexOf(l.id) > doc.layerOrder.indexOf(layer.id)) {
          clearLayerCache(l.id);
        }
      });
      continue;
    }
    
    let cached = getLayerCache(layer.id);

    if (!cached || layer.filters || layer.styles) {
      const singleLayerCanvas = await renderLayerToCanvas(layer, doc);
      if (singleLayerCanvas) {
        let canvasToCache = singleLayerCanvas;
        if (adjustments.length > 0 && (layer.type === 'raster' || layer.type === 'vector' || layer.type === 'smartobject')) {
            const adjCtx = canvasToCache.getContext('2d')!;
            let bmp = adjCtx.getImageData(0, 0, canvasToCache.width, canvasToCache.height);
            adjustments.forEach(adj => {
                if (bmp) bmp = applyAdjustments(bmp, adj);
            });
            adjCtx.putImageData(bmp, 0, 0);
        }

        if (layer.filters) {
            canvasToCache = applyFilters(canvasToCache, layer);
        }
        
        cached = canvasToCache;
        if (!layer.filters && !layer.styles) { // Don't cache filtered/styled layers
            setLayerCache(layer.id, cached);
        }
      }
    }
    
    if (!cached) continue;

    ctx.globalAlpha = layer.opacity;
    ctx.globalCompositeOperation = layer.blendMode;

    const disp = getDisplacement();
    if (disp && layer.id === useEditorStore.getState().activeLayerId) {
      const liveCtx = cached.getContext('2d', { willReadFrequently: true })!;
      let bmp = liveCtx.getImageData(0, 0, cached.width, cached.height);
      const liquified = applyLiquifyToBitmap(bmp, disp);
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = liquified.width;
      tempCanvas.height = liquified.height;
      tempCanvas.getContext('2d')!.putImageData(liquified, 0, 0);
      ctx.drawImage(tempCanvas, x1, y1, w, h, x1, y1, w, h);

    } else {
      ctx.drawImage(cached, x1, y1, w, h, x1, y1, w, h);
    }
  }

  // Reset context
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";

  clearDirty();

  if (selectionPath) {
    drawMarchingAnts(ctx, selectionPath, time);
  }
}
