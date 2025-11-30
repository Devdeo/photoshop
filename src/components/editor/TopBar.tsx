"use client";

import { useEditorStore } from "@/state/useEditorStore";

export function TopBar() {
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const zoom = useEditorStore((s) => s.zoom);
  const setZoom = useEditorStore((s) => s.setZoom);
  const document = useEditorStore((s) => s.document);

  return (
    <div className="h-14 border-b border-border flex items-center justify-between px-4 bg-card">
      {/* Left */}
      <div className="flex items-center gap-3 text-sm">
        <span className="font-semibold">Pixflow Editor</span>
        <span className="text-xs text-muted-foreground">
          {document ? document.meta.name : "Loading..."}
        </span>
      </div>

      {/* Center */}
      <div className="flex items-center gap-3 text-xs">
        <button
          onClick={undo}
          className="px-2 py-1 bg-secondary rounded hover:bg-accent"
        >
          Undo
        </button>
        <button
          onClick={redo}
          className="px-2 py-1 bg-secondary rounded hover:bg-accent"
        >
          Redo
        </button>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 text-xs">
        <span className="text-muted-foreground">Zoom:</span>
        <span className="font-medium">{(zoom * 100).toFixed(0)}%</span>
        <button
          onClick={() => setZoom(1)}
          className="px-2 py-1 bg-secondary rounded hover:bg-accent"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
