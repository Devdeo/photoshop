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
import { getActiveTool } from "@/core/tools/registry";
import type { PointerData, ToolContext } from "@/core/tools/ToolBase";
import { createRasterLayerFromFile } from "@/core/file/imageLoader";
import { clearAllLayerCache } from "@/core/rendering/cacheStore";
import { markDirty } from "@/core/rendering/dirtyTracker";
import { useHistoryStore } from "@/state/useHistoryStore";
import { useSnap } from "@/hooks/useSnap";

export function CanvasViewport() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number>();

  const document = useEditorStore((s) => s.document);
  const activeToolId = useEditorStore((s) => s.activeTool);
  const activeLayerId = useEditorStore((s) => s.activeLayerId);
  const zoom = useEditorStore((s) => s.zoom);
  const offset = useEditorStore((s) => s.offset);
  const selectionPath = useEditorStore((s) => s.selectionPath);
  const setZoom = useEditorStore((s) => s.setZoom);
  const setOffset = useEditorStore((s) => s.setOffset);
  const setDocument = useEditorStore((s) => s.setDocument);
  const addNewLayer = useEditorStore((s) => s.addNewLayer);
  const setActiveLayer = useEditorStore((s) => s.setActiveLayer);
  const pushHistory = useHistoryStore(s => s.pushHistory);
  const { snapPosition } = useSnap();

  // Main render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    let time = 0;

    const loop = () => {
      if (document) {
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
        
        const activeTool = getActiveTool();
        if (activeTool && activeTool.renderOverlay) {
          activeTool.renderOverlay(ctx, toolCtx);
        }

        ctx.restore();
      }
      animationFrameRef.current = requestAnimationFrame(loop);
    }
    animationFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      clearAllLayerCache();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [document, zoom, offset, selectionPath, activeLayerId, activeToolId]);

  const activeTool = getActiveTool();

  const toolCtx: ToolContext = {
    document: document!,
    activeLayerId: activeLayerId!,
    history: useHistoryStore.getState(),
    dispatch: useEditorStore.setState,
    setDocument: setDocument,
    setActiveLayer: setActiveLayer,
    markDirty: markDirty,
    snapPosition: snapPosition,
  };

  const toPointerData = (e: ReactPointerEvent<HTMLCanvasElement>): PointerData => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left - offset.x) / zoom;
    const y = (e.clientY - rect.top - offset.y) / zoom;

    return {
      x,
      y,
      pressure: e.pressure,
      buttons: e.buttons,
      shiftKey: e.shiftKey,
      altKey: e.altKey,
      ctrlKey: e.ctrlKey,
      metaKey: e.metaKey
    };
  }

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!activeTool || !activeTool.onPointerDown || !document) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const data = toPointerData(e);
    activeTool.onPointerDown(data, {...toolCtx, document});
  }

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!activeTool || !activeTool.onPointerMove || !document) return;
    const data = toPointerData(e);
    activeTool.onPointerMove(data, {...toolCtx, document});
  }

  const handlePointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!activeTool || !activeTool.onPointerUp || !document) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    const data = toPointerData(e);
    activeTool.onPointerUp(data, {...toolCtx, document});
  }

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY * 0.005;
      const newZoom = zoom * (1 - delta);
      setZoom(newZoom);
    } else {
        e.preventDefault();
        const newOffset = {
            x: offset.x - e.deltaX,
            y: offset.y - e.deltaY
        };
        setOffset(newOffset.x, newOffset.y);
    }
  }

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!e.dataTransfer.files.length) return;

    const file = e.dataTransfer.files[0];
    if (!file.type.startsWith("image/")) return;

    const layer = await createRasterLayerFromFile(file);
    addNewLayer(layer);
    pushHistory("Drop image");
  }

  const cursor = activeTool?.cursor ?? "default";

  return (
    <div
      className="w-full h-full flex items-center justify-center bg-neutral-900 overflow-hidden"
      onWheel={handleWheel}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <div className="relative bg-neutral-950 border border-neutral-700/50 shadow-lg"
        style={{
            width: document?.meta.width ?? 0,
            height: document?.meta.height ?? 0,
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
            transformOrigin: 'top left'
        }}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          style={{ cursor, imageRendering: zoom > 2 ? 'pixelated' : 'auto' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          width={document?.meta.width}
          height={document?.meta.height}
        />
      </div>
    </div>
  );
}
