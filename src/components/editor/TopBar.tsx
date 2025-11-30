"use client";

import { useEditorStore } from "@/state/useEditorStore";

interface TopBarProps {
  projectId: string;
}

export default function TopBar({ projectId }: TopBarProps) {
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  const zoom = useEditorStore((s) => s.zoom);
  const setZoom = useEditorStore((s) => s.setZoom);

  return (
    <div className="h-14 border-b border-neutral-800 flex items-center justify-between px-4 bg-neutral-950">
      {/* Left */}
      <div className="flex items-center gap-3 text-sm">
        <span className="font-semibold">Pixflow Editor</span>
        <span className="text-xs text-neutral-400">Project: {projectId}</span>
      </div>

      {/* Center */}
      <div className="flex items-center gap-3 text-xs text-neutral-300">
        <button
          onClick={undo}
          className="px-2 py-1 bg-neutral-800 rounded hover:bg-neutral-700"
        >
          Undo
        </button>

        <button
          onClick={redo}
          className="px-2 py-1 bg-neutral-800 rounded hover:bg-neutral-700"
        >
          Redo
        </button>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 text-xs">
        <span className="text-neutral-400">Zoom:</span>
        <span className="text-neutral-200 font-medium">
          {(zoom * 100).toFixed(0)}%
        </span>

        <button
          onClick={() => setZoom(1)}
          className="px-2 py-1 bg-neutral-800 rounded hover:bg-neutral-700 text-xs"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
