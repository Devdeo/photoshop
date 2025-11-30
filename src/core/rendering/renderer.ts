
// src/core/rendering/renderer.ts

import type { DocumentState, AnyLayer, VectorLayer, TextLayer, RasterLayer, LayerMask } from "@/core/document/types";
import { getBitmap } from "./bitmapStore";
import { getSelectionMask } from "../selection/selectionState";
import { drawMarchingAnts } from "../selection/marchingAnts";
import { applyAdjustments } from "@/core/adjustments/filterEngine";
import type { AdjustmentLayer } from "@/core/adjustments/adjustmentTypes";
import { applyMaskToBitmap } from "@/core/mask/maskEngine";


export function renderDocument(
  ctx: CanvasRenderingContext2D,
  doc: DocumentState | null,
  selectionPath: Path2D | null,
  time: number,
) {
  const { canvas } = ctx;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#2b2b2b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (!doc) return;

  const orderedLayers: AnyLayer[] = doc.layerOrder
    .map((id) => doc.layers[id])
    .filter(Boolean) as AnyLayer[];
    
  const adjustments: AdjustmentLayer[] = [];

  orderedLayers.forEach((layer) => {
    if (!layer.visible) return;

    if ((layer as any).type === "adjustment") {
      adjustments.push(layer as any);
      return;
    }

    ctx.save();
    ctx.globalAlpha = layer.opacity;

    // Apply transform
    const cx = layer.position.x + layer.size.width / 2;
    const cy = layer.position.y + layer.size.height / 2;
    ctx.translate(cx, cy);
    ctx.rotate(layer.rotation * (Math.PI / 180));
    ctx.translate(-cx, -cy);
    ctx.translate(layer.position.x, layer.position.y)


    if (layer.type === "raster") {
      const rLayer = layer as RasterLayer;
      let bitmap = getBitmap(rLayer.bitmapId);
      if (bitmap) {
        // apply adjustments
        adjustments.forEach(adj => {
          if (bitmap) { // check again as it's reassigned
            bitmap = applyAdjustments(bitmap, adj);
          }
        });
        
        // apply mask if exists
        if (doc.masks && rLayer.maskId && doc.masks[rLayer.maskId]) {
          const maskDef = doc.masks[rLayer.maskId] as LayerMask;
          bitmap = applyMaskToBitmap(bitmap, maskDef);
        }

        // This is slow, but required for rotation/scaling
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = bitmap.width;
        tempCanvas.height = bitmap.height;
        tempCanvas.getContext('2d')?.putImageData(bitmap, 0, 0);

        ctx.drawImage(tempCanvas, 0, 0, layer.size.width, layer.size.height);
      }
    }

    if (layer.type === "text") {
      const tLayer = layer as TextLayer;
      ctx.fillStyle = tLayer.color;
      ctx.font = `${tLayer.fontSize}px system-ui`;
      ctx.textAlign = tLayer.align;
      ctx.fillText(tLayer.text || "Text", 0, tLayer.fontSize);
    }

    if (layer.type === "vector") {
      const vLayer = layer as VectorLayer;
      vLayer.shapes.forEach((shape) => {
        if (shape.type === "rect") {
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

    ctx.restore();
  });

  if (selectionPath) {
    drawMarchingAnts(ctx, selectionPath, time);
  }
}
