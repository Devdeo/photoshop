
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
            i === historyIndex ? "bg-primary/20" : "hover:bg-neutral-200"
          }`}
        >
          <img
            src={entry.thumbnail}
            alt={entry.label}
            className="w-20 h-12 object-contain rounded border border-neutral-300 bg-neutral-100"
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
    <div className="h-full bg-[#f5f5f5] border-t border-[#e5e5e5] flex items-center">
        <div className="flex-1 h-full">
            <HistoryTimeline />
        </div>
        <div className="flex items-center gap-2 text-xs px-4 text-[#666]">
            <span>Zoom:</span>
            <span className="font-medium text-[#111]">{(zoom * 100).toFixed(0)}%</span>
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
