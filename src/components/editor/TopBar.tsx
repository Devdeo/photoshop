"use client";

import { Button } from "../ui/button";
import { Share2, Save, Undo, Redo, ZoomIn, ZoomOut } from "lucide-react";
import { useEditorStore } from "@/state/useEditorStore";

export function TopBar() {
  const { zoom, setZoom, undo, redo, history, historyIndex } = useEditorStore(
    (s) => ({
      zoom: s.zoom,
      setZoom: s.setZoom,
      undo: s.undo,
      redo: s.redo,
      history: s.history,
      historyIndex: s.historyIndex,
    })
  );

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  return (
    <header className="h-14 bg-card border-b flex items-center px-4 justify-between">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-semibold">Untitled Project</h1>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => setZoom(zoom - 0.1)}>
          <ZoomOut />
        </Button>
        <span className="text-sm font-mono w-16 text-center">
          {Math.round(zoom * 100)}%
        </span>
        <Button variant="ghost" size="icon" onClick={() => setZoom(zoom + 0.1)}>
          <ZoomIn />
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={undo}
          disabled={!canUndo}
        >
          <Undo />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={redo}
          disabled={!canRedo}
        >
          <Redo />
        </Button>
        <Button variant="outline" size="sm">
          <Share2 className="mr-2" />
          Share
        </Button>
        <Button size="sm">
          <Save className="mr-2" />
          Save
        </Button>
      </div>
    </header>
  );
}
