
// src/core/rendering/renderer.ts

import type { DocumentState, AnyLayer, VectorLayer, TextLayer, RasterLayer } from "@/core/document/types";
import { getBitmap } from "./bitmapStore";
import { getSelectionMask } from "../selection/selectionState";
import { drawMarchingAnts } from "../selection/marchingAnts";
import { applyAdjustments } from "@/core/adjustments/filterEngine";
import type { AdjustmentLayer } from "@/core/adjustments/adjustmentTypes";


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
      adjustments.push(layer as AdjustmentLayer);
      return;
    }

    ctx.save();
    ctx.globalAlpha = layer.opacity;

    if (layer.type === "raster") {
      const rLayer = layer as RasterLayer;
      let bitmap = getBitmap(rLayer.bitmapId);
      if (bitmap) {
        // apply all active adjustments
        adjustments.forEach(adj => {
          if (bitmap) { // check again as it's reassigned
            bitmap = applyAdjustments(bitmap, adj);
          }
        });
        ctx.putImageData(bitmap, layer.position.x, layer.position.y);
      }
    }

    if (layer.type === "text") {
      const tLayer = layer as TextLayer;
      ctx.fillStyle = tLayer.color;
      ctx.font = `${tLayer.fontSize}px system-ui`;
      ctx.textAlign = tLayer.align;
      ctx.fillText(tLayer.text || "Text", layer.position.x, layer.position.y);
    }

    if (layer.type === "vector") {
      const vLayer = layer as VectorLayer;
      ctx.translate(layer.position.x, layer.position.y);
      vLayer.shapes.forEach((shape) => {
        if (shape.type === "rect") {
          ctx.fillStyle = shape.fill;
          ctx.strokeStyle = shape.stroke;
          ctx.lineWidth = shape.strokeWidth;

          ctx.beginPath();
          ctx.rect(shape.x, shape.y, shape.width, shape.height);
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
