

"use client";

import { useState } from "react";
import useKeyboardShortcuts from "@/hooks/useKeyboardShortcuts";
import CommandPalette from "./CommandPalette";
import { TopBar } from "./TopBar/TopBar";
import { LeftToolbar } from "./LeftToolbar/LeftToolbar";
import { RightPanels } from "./RightPanels/RightPanels";
import { CanvasViewport } from "./CanvasViewport";
import { Logo } from "../icons/logo";
import useAutosave from "@/hooks/useAutosave";
import { BottomTimeline } from "./BottomTimeline";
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
    <div className="flex flex-col md:flex-row h-screen w-screen bg-neutral-950 text-neutral-200 overflow-hidden relative">
      <Rulers onCreateGuide={(dir, pos) => {
        if (dir === "horizontal") addHorizontal(pos);
        if (dir === "vertical") addVertical(pos);
      }} />
      <GuideOverlay />
      
      {/* Desktop Left Toolbar */}
      <div className="hidden md:flex w-12 border-r border-neutral-800 bg-neutral-950 flex-col items-center z-10">
        <div className="h-10 flex items-center justify-center border-b border-neutral-800 w-full">
          <Logo className="w-6 h-6" />
        </div>
        <LeftToolbar />
      </div>

      <main className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <div className="flex-1 min-h-0 bg-neutral-900">
          <CanvasViewport />
        </div>
        
        {/* Desktop Bottom Timeline */}
        <div className="hidden md:block h-28 border-t border-neutral-800 bg-neutral-950">
          <BottomTimeline />
        </div>

        {/* Mobile Bottom Toolbar */}
        <div className="md:hidden h-12 border-t border-neutral-800 bg-neutral-950 flex items-center justify-center z-10">
            <LeftToolbar />
        </div>
      </main>

      {/* Desktop Right Panels */}
      <div className="hidden md:block w-64 border-l border-neutral-800 bg-neutral-950 z-10">
        <RightPanels />
      </div>

      {/* TODO: Implement Mobile Drawer for Right Panels */}
      
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}

    