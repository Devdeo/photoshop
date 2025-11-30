// src/components/editor/BottomTimeline.tsx
"use client";

import { useHistoryStore } from "@/state/useHistoryStore";
import type { HistoryEntry } from "@/state/useHistoryStore";
import { useEditorStore } from "@/state/useEditorStore";
import { Button } from "../ui/button";

export function HistoryTimeline() {
  const history = useHistoryStore((s) => s.history);
  const historyIndex = useHistoryStore((s) => s.historyIndex);
  const setHistoryIndex = useHistoryStore((s) => s.setHistoryIndex);

  function handleHistoryClick(entry: HistoryEntry, index: number) {
    setHistoryIndex(index);
  }

  return (
    <div className="flex gap-2 overflow-x-auto p-2 h-full">
      {history.map((entry, i) => (
        <div
          key={entry.id}
          onClick={() => handleHistoryClick(entry, i)}
          className={`flex flex-col items-center justify-center cursor-pointer p-1 rounded-md h-full ${
            i === historyIndex ? "bg-indigo-500/20" : "hover:bg-neutral-800"
          }`}
        >
          <img
            src={entry.thumbnail}
            alt={entry.label}
            className="w-20 h-12 object-contain rounded border border-neutral-700 bg-neutral-900"
          />
          <span className="text-[10px] text-neutral-500 mt-1 truncate max-w-20">
            {entry.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export function BottomTimeline() {
    const zoom = useEditorStore(s => s.zoom);
    const setZoom = useEditorStore(s => s.setZoom);

  return (
    <div className="h-full bg-neutral-950 border-t border-neutral-800 flex items-center">
        <div className="flex-1 h-full">
            <HistoryTimeline />
        </div>
        <div className="flex items-center gap-2 text-xs px-4">
            <span className="text-neutral-500">Zoom:</span>
            <span className="font-medium text-neutral-300">{(zoom * 100).toFixed(0)}%</span>
            <Button
                onClick={() => setZoom(1)}
                variant="secondary"
                size="sm"
            >
                Reset
            </Button>
        </div>
    </div>
  );
}
