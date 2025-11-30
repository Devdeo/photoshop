// src/components/editor/CanvasViewport.tsx
"use client";

import {
  useEffect,
  useRef,
  PointerEvent as ReactPointerEvent,
  WheelEvent,
  DragEvent,
} from "react";
import { useEditorStore } from "@/state/useEditorStore";
import { renderDocument } from "@/core/rendering/renderer";
import { getToolById } from "@/core/tools/registry";
import type { PointerData, ToolContext } from "@/core/tools/ToolBase";
import { createRasterLayerFromFile } from "@/core/file/imageLoader";
import { computeTransformBox } from "@/core/transform/computeBox";
import { getCropBox } from "@/core/crop/cropState";
import { getStraightenAngle } from "@/core/tools/straightenTool";
import { throttleAnimationFrame } from "@/core/performance/throttle";
import { clearAllLayerCache } from "@/core/rendering/cacheStore";
import { markDirty } from "@/core/rendering/dirtyTracker";

export function CanvasViewport() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number>();

  const document = useEditorStore((s) => s.document);
  const activeTool = useEditorStore((s) => s.activeTool);
  const activeLayerId = useEditorStore((s) => s.activeLayerId);
  const zoom = useEditorStore((s) => s.zoom);
  const offset = useEditorStore((s) => s.offset);
  const selectionPath = useEditorStore((s) => s.selectionPath);
  const setZoom = useEditorStore((s) => s.setZoom);
  const setOffset = useEditorStore((s) => s.setOffset);
  const pushHistory = useEditorStore((s) => s.pushHistory);
  const addNewLayer = useEditorStore((s) => s.addNewLayer);

  // Main render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let time = 0;

    const draw = throttleAnimationFrame(() => {
      if (!document) return;
      time = performance.now() / 50; // slow down animation

      const rect = canvas.getBoundingClientRect();
      if (
        canvas.width !== rect.width * window.devicePixelRatio ||
        canvas.height !== rect.height * window.devicePixelRatio
      ) {
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        markDirty(0, 0, document.meta.width, document.meta.height);
      }
      
      ctx.save();
      ctx.translate(offset.x, offset.y);
      ctx.scale(zoom, zoom);

      renderDocument(ctx, document, selectionPath, time);

      // Draw transform box for active layer
      if (document && activeLayerId && activeTool === 'transform') {
        const activeLayer = document.layers[activeLayerId];
        if (activeLayer) {
          const box = computeTransformBox(activeLayer);

          ctx.save();
          ctx.strokeStyle = "white";
          ctx.lineWidth = 1 / zoom;

          // draw bounding box
          ctx.beginPath();
          ctx.moveTo(box[0].x, box[0].y);
          ctx.lineTo(box[1].x, box[1].y);
          ctx.lineTo(box[2].x, box[2].y);
          ctx.lineTo(box[3].x, box[3].y);
          ctx.closePath();
          ctx.stroke();

          // draw handles
          ctx.fillStyle = "white";
          const handleSize = 8 / zoom;
          box.forEach((p) => {
            ctx.fillRect(p.x - handleSize/2, p.y - handleSize/2, handleSize, handleSize);
          });

          // rotate handle
          const rotDist = 30 / zoom;
          const rotHandleY = box[1].y - ((box[1].y - box[0].y) / (box[1].x - box[0].x)) * rotDist;
          const rotHandleX = box[1].x + rotDist;

          ctx.beginPath();
          ctx.arc(rotHandleX, rotHandleY, handleSize/2, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        }
      }
      
      // draw crop overlay if crop tool active
      const crop = getCropBox();
      if (crop) {
        // darken outside region
        ctx.save();
        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.fillRect(0, 0, canvas.width, crop.y);
        ctx.fillRect(0, crop.y, crop.x, crop.height);
        ctx.fillRect(crop.x + crop.width, crop.y, canvas.width - (crop.x + crop.width), crop.height);
        ctx.fillRect(0, crop.y + crop.height, canvas.width, canvas.height - (crop.y + crop.height));
        ctx.restore();

        // crop border
        ctx.save();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.strokeRect(crop.x, crop.y, crop.width, crop.height);
        ctx.restore();

        // handles (small squares)
        const handleSize = 8;
        const handles = [
          { x: crop.x, y: crop.y },
          { x: crop.x + crop.width, y: crop.y },
          { x: crop.x + crop.width, y: crop.y + crop.height },
          { x: crop.x, y: crop.y + crop.height },
        ];

        ctx.save();
        ctx.fillStyle = "#fff";
        handles.forEach((h) => {
          ctx.fillRect(h.x - handleSize/2, h.y - handleSize/2, handleSize, handleSize);
        });
        ctx.restore();
      }

      ctx.restore();
    });

    const loop = () => {
        draw();
        animationFrameRef.current = requestAnimationFrame(loop);
    }
    animationFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      clearAllLayerCache();
    };
  }, [document, zoom, offset, selectionPath, activeLayerId, activeTool]);

  const tool = getToolById(activeTool);

  const toolCtx: ToolContext = {
    startAction: (label) => pushHistory(label),
    setOffset: (x, y) => setOffset(x, y),
    getOffset: () => offset,
  };

  function toPointerData(e: ReactPointerEvent<HTMLCanvasElement>): PointerData {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left - offset.x) / zoom;
    const y = (e.clientY - rect.top - offset.y) / zoom;

    return {
      x,
      y,
      buttons: e.buttons,
    };
  }

  function handlePointerDown(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (!tool || !tool.onPointerDown) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const data = toPointerData(e);
    tool.onPointerDown(data, toolCtx);
  }

  function handlePointerMove(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (!tool || !tool.onPointerMove) return;
    const data = toPointerData(e);
    tool.onPointerMove(data, toolCtx);
  }

  function handlePointerUp(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (!tool || !tool.onPointerUp) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    const data = toPointerData(e);
    tool.onPointerUp(data, toolCtx);
  }

  function handleWheel(e: WheelEvent<HTMLDivElement>) {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = -e.deltaY * 0.001;
      const newZoom = zoom + delta;
      setZoom(newZoom);
    }
  }

  async function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (!e.dataTransfer.files.length) return;

    const file = e.dataTransfer.files[0];
    if (!file.type.startsWith("image/")) return;

    const layer = await createRasterLayerFromFile(file);
    addNewLayer(layer);
    pushHistory("Drop image");
  }

  const cursor = tool?.cursor ?? "default";

  return (
    <div
      className="w-full h-full flex items-center justify-center bg-background"
      onWheel={handleWheel}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <div className="relative bg-muted/20 border border-border rounded-lg shadow-lg w-[90%] h-[90%]">
        <canvas
          ref={canvasRef}
          className="w-full h-full rounded-lg"
          style={{ cursor }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        />
      </div>
    </div>
  );
}
