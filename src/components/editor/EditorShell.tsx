
"use client";

import { useState } from "react";
import useKeyboardShortcuts from "@/hooks/useKeyboardShortcuts";
import CommandPalette from "./CommandPalette";
import { TopBar } from "./TopBar";
import { LeftToolbar } from "./LeftToolbar";
import { RightPanels } from "./RightPanels";
import { CanvasViewport } from "./CanvasViewport";
import { Logo } from "../icons/logo";
import useAutosave from "@/hooks/useAutosave";
import { HistoryTimeline } from "./BottomTimeline";
import ExportDialog from "./ExportDialog";
import Rulers from "./Rulers";
import GuideOverlay from "./GuideOverlay";
import { useGuideStore } from "@/state/useGuideStore";

interface EditorShellProps {
  projectId: string;
}

export function EditorShell({ projectId }: EditorShellProps) {
  useAutosave();

  const [paletteOpen, setPaletteOpen] = useState(false);
  const { addHorizontal, addVertical } = useGuideStore();

  useKeyboardShortcuts(() => {
    setPaletteOpen((v) => !v);
  });

  return (
    <div className="flex h-screen w-screen bg-muted overflow-hidden relative">
      <Rulers onCreateGuide={(dir, pos) => {
        if (dir === "horizontal") addHorizontal(pos);
        if (dir === "vertical") addVertical(pos);
      }} />
      <GuideOverlay />
      
      <div className="flex flex-col w-14 border-r border-border bg-card z-10">
        <div className="h-14 flex items-center justify-center border-b border-border">
          <Logo />
        </div>
        <LeftToolbar />
      </div>

      <main className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <div className="flex-1 min-h-0">
          <CanvasViewport />
        </div>
        <div className="h-28 border-t border-border bg-card">
          <HistoryTimeline />
        </div>
      </main>

      <div className="w-80 border-l border-border bg-card z-10">
        <RightPanels />
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
