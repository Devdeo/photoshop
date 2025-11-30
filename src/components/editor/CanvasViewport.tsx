"use client";

import {
  useEffect,
  useRef,
  PointerEvent as ReactPointerEvent,
  WheelEvent,
} from "react";
import { useEditorStore } from "@/state/useEditorStore";
import { renderDocument } from "@/core/rendering/renderer";
import { getToolById } from "@/core/tools/registry";
import type { PointerData, ToolContext } from "@/core/tools/ToolBase";
import { getSelectionMask } from "@/core/selection/selectionState";
import { drawMarchingAnts } from "@/core/selection/marchingAnts";

export function CanvasViewport() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number>();

  const document = useEditorStore((s) => s.document);
  const activeTool = useEditorStore((s) => s.activeTool);
  const zoom = useEditorStore((s) => s.zoom);
  const offset = useEditorStore((s) => s.offset);
  const selectionPath = useEditorStore((s) => s.selectionPath);
  const setZoom = useEditorStore((s) => s.setZoom);
  const setOffset = useEditorStore((s) => s.setOffset);
  const pushHistory = useEditorStore((s) => s.pushHistory);

  // Main render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let time = 0;

    const draw = (now: number) => {
      time = now / 50; // slow down animation

      // Setup canvas size
      const rect = canvas.getBoundingClientRect();
      if (
        canvas.width !== rect.width * window.devicePixelRatio ||
        canvas.height !== rect.height * window.devicePixelRatio
      ) {
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      
      // Apply offset + zoom
      ctx.save();
      ctx.translate(offset.x, offset.y);
      ctx.scale(zoom, zoom);

      renderDocument(ctx, document || null);
      
      // Draw selection outline (marching ants)
      const finalSelectionPath = selectionPath;
      if (finalSelectionPath) {
        drawMarchingAnts(ctx, finalSelectionPath, time);
      }

      ctx.restore();

      animationFrameRef.current = requestAnimationFrame(draw);
    };

    animationFrameRef.current = requestAnimationFrame(draw);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [document, zoom, offset, selectionPath]);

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

  const cursor = tool?.cursor ?? "default";

  return (
    <div
      className="w-full h-full flex items-center justify-center bg-background"
      onWheel={handleWheel}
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
