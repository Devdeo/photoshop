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
  return (
    <div className="h-full bg-neutral-950 border-t border-neutral-800">
        <HistoryTimeline />
    </div>
  );
}
