// src/components/editor/BottomTimeline.tsx
"use client";

import { useHistoryStore } from "@/state/useHistoryStore";
import type { HistoryEntry } from "@/state/useHistoryStore";

export function HistoryTimeline() {
  const history = useHistoryStore((s) => s.history);
  const historyIndex = useHistoryStore((s) => s.historyIndex);
  const setHistoryIndex = useHistoryStore((s) => s.setHistoryIndex);

  function handleHistoryClick(entry: HistoryEntry, index: number) {
    setHistoryIndex(index);
  }

  return (
    <div className="flex gap-2 overflow-x-auto p-2">
      {history.map((entry, i) => (
        <div
          key={entry.id}
          onClick={() => handleHistoryClick(entry, i)}
          className={`flex flex-col items-center justify-center cursor-pointer p-1 rounded-md ${
            i === historyIndex ? "bg-primary/20" : "hover:bg-accent"
          }`}
        >
          <img
            src={entry.thumbnail}
            alt={entry.label}
            className="w-20 h-12 object-contain rounded border bg-muted"
          />
          <span className="text-[10px] text-muted-foreground mt-1 truncate max-w-20">
            {entry.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export function BottomTimeline() {
  return (
    <div className="h-full bg-card border-t">
        <HistoryTimeline />
    </div>
  );
}
