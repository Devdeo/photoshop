
// src/components/editor/CanvasViewport.tsx
"use client";

import {
  useEffect,
  useRef,
  PointerEvent as ReactPointerEvent,
  WheelEvent,
  DragEvent,
  useState,
  TouchEvent as ReactTouchEvent,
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

// Function to calculate distance between two touch points
function getTouchDistance(t1: React.Touch, t2: React.Touch): number {
  return Math.sqrt(
    Math.pow(t1.clientX - t2.clientX, 2) + Math.pow(t1.clientY - t2.clientY, 2)
  );
}

// Function to calculate the center of two touch points
function getTouchCenter(t1: React.Touch, t2: React.Touch): { x: number, y: number } {
  return {
    x: (t1.clientX + t2.clientX) / 2,
    y: (t1.clientY + t2.clientY) / 2,
  };
}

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

  // State for gesture handling
  const [lastTouchDistance, setLastTouchDistance] = useState<number | null>(null);
  const [lastTouchCenter, setLastTouchCenter] = useState<{ x: number, y: number } | null>(null);
  const isGestureRef = useRef(false);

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

  const toPointerData = (e: ReactPointerEvent<HTMLCanvasElement> | React.Touch): PointerData => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = (e.clientX - rect.left - offset.x) / zoom;
    const y = (e.clientY - rect.top - offset.y) / zoom;
    
    let pressure = 0.5; // Default for mouse
    if ('pressure' in e) pressure = e.pressure;
    if ('force' in e) pressure = e.force; // For touch events

    return {
      x,
      y,
      pressure: pressure,
      buttons: 'buttons' in e ? e.buttons : 1, // Assume left-click for touch
      shiftKey: 'shiftKey' in e ? e.shiftKey : false,
      altKey: 'altKey' in e ? e.altKey : false,
      ctrlKey: 'ctrlKey' in e ? e.ctrlKey : false,
      metaKey: 'metaKey' in e ? e.metaKey : false,
    };
  }

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (isGestureRef.current) return;
    if (!activeTool || !activeTool.onPointerDown || !document) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const data = toPointerData(e);
    activeTool.onPointerDown(data, {...toolCtx, document});
  }

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (isGestureRef.current) return;
    if (!activeTool || !activeTool.onPointerMove || !document) return;
    const data = toPointerData(e);
    activeTool.onPointerMove(data, {...toolCtx, document});
  }

  const handlePointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (isGestureRef.current) {
        isGestureRef.current = false;
        return;
    }
    if (!activeTool || !activeTool.onPointerUp || !document) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    const data = toPointerData(e);
    activeTool.onPointerUp(data, {...toolCtx, document});
  }

  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      const delta = e.deltaY * 0.005;
      const newZoom = zoom * (1 - delta);
      setZoom(newZoom);
    } else {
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

  // --- GESTURE HANDLERS ---
  const handleTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
        isGestureRef.current = true;
        setLastTouchDistance(getTouchDistance(e.touches[0], e.touches[1]));
        setLastTouchCenter(getTouchCenter(e.touches[0], e.touches[1]));
    } else if (e.touches.length === 1) {
        if (!activeTool || !activeTool.onPointerDown || !document) return;
        const data = toPointerData(e.touches[0]);
        activeTool.onPointerDown(data, {...toolCtx, document});
    }
  }

  const handleTouchMove = (e: ReactTouchEvent<HTMLDivElement>) => {
    e.preventDefault(); // Prevent scrolling page
    if (e.touches.length === 2 && lastTouchDistance && lastTouchCenter) {
      const newDist = getTouchDistance(e.touches[0], e.touches[1]);
      const newCenter = getTouchCenter(e.touches[0], e.touches[1]);
      
      // Zoom
      const scale = newDist / lastTouchDistance;
      const newZoom = zoom * scale;
      setZoom(newZoom);

      // Pan
      const dx = newCenter.x - lastTouchCenter.x;
      const dy = newCenter.y - lastTouchCenter.y;
      setOffset(offset.x + dx, offset.y + dy);

      setLastTouchDistance(newDist);
      setLastTouchCenter(newCenter);
    } else if (e.touches.length === 1) {
        if (!activeTool || !activeTool.onPointerMove || !document) return;
        const data = toPointerData(e.touches[0]);
        activeTool.onPointerMove(data, {...toolCtx, document});
    }
  }

  const handleTouchEnd = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      if (isGestureRef.current) {
        isGestureRef.current = false;
      } else {
        if (!activeTool || !activeTool.onPointerUp || !document) return;
        // Use changedTouches to get the touch that was lifted
        const data = toPointerData(e.changedTouches[0]);
        activeTool.onPointerUp(data, {...toolCtx, document});
      }
    }
    setLastTouchDistance(null);
    setLastTouchCenter(null);
  }

  const cursor = activeTool?.cursor ?? "default";

  return (
    <div
      className="w-full h-full flex items-center justify-center bg-neutral-900 overflow-hidden touch-none"
      onWheel={handleWheel}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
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

    