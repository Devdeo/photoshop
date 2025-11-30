
"use client";

import { useEffect, useMemo, useState } from "react";
import { useEditorStore } from "@/state/useEditorStore";
import { clearSelection } from "@/core/selection/selectionState";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface CommandItem {
  id: string;
  label: string;
  run: () => void;
}

export default function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const setActiveTool = useEditorStore((s) => s.setActiveTool);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const setZoom = useEditorStore((s) => s.setZoom);

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const commands: CommandItem[] = useMemo(
    () => [
      {
        id: "tool-move",
        label: "Switch to Move Tool (V)",
        run: () => setActiveTool("move"),
      },
      {
        id: "tool-brush",
        label: "Switch to Brush Tool (B)",
        run: () => setActiveTool("brush"),
      },
      {
        id: "tool-eraser",
        label: "Switch to Eraser Tool (E)",
        run: () => setActiveTool("eraser"),
      },
      {
        id: "tool-text",
        label: "Switch to Text Tool (T)",
        run: () => setActiveTool("text"),
      },
      {
        id: "tool-lasso",
        label: "Switch to Lasso Tool (L)",
        run: () => setActiveTool("lasso"),
      },
      {
        id: "tool-rect-select",
        label: "Switch to Rectangular Selection (M)",
        run: () => setActiveTool("rectSelect"),
      },
      {
        id: "undo",
        label: "Undo",
        run: () => undo(),
      },
      {
        id: "redo",
        label: "Redo",
        run: () => redo(),
      },
      {
        id: "zoom-fit",
        label: "Reset Zoom (100%)",
        run: () => setZoom(1),
      },
      {
        id: "deselect",
        label: "Deselect Selection",
        run: () => clearSelection(),
      },
    ],
    [setActiveTool, undo, redo, setZoom]
  );

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return commands;
    return commands.filter((c) => c.label.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setSelectedIndex(0);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, Math.max(filtered.length - 1, 0)));
        return;
      }

      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
        return;
      }

      if (e.key === "Enter") {
        e.preventDefault();
        const cmd = filtered[selectedIndex];
        if (cmd) {
          cmd.run();
          onClose();
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, filtered, selectedIndex, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center pt-24 bg-black/60">
      <div className="w-full max-w-md rounded-xl bg-neutral-950 border border-neutral-800 shadow-xl overflow-hidden">
        <div className="border-b border-neutral-800">
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command…"
            className="w-full bg-neutral-900 text-sm px-3 py-2 outline-none text-neutral-200 placeholder:text-neutral-500"
          />
        </div>
        <div className="max-h-64 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-3 py-3 text-xs text-neutral-500">
              No commands found.
            </div>
          ) : (
            filtered.map((cmd, idx) => (
              <button
                key={cmd.id}
                onClick={() => {
                  cmd.run();
                  onClose();
                }}
                className={`w-full text-left px-3 py-2 text-xs ${
                  idx === selectedIndex
                    ? "bg-indigo-500 text-black"
                    : "bg-neutral-950 text-neutral-300 hover:bg-neutral-900"
                }`}
              >
                {cmd.label}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
