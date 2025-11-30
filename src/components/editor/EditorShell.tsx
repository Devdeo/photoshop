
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
    <div className="w-full h-full flex flex-col overflow-hidden bg-neutral-900 text-neutral-200">
      <Rulers onCreateGuide={(dir, pos) => {
        if (dir === "horizontal") addHorizontal(pos);
        if (dir === "vertical") addVertical(pos);
      }} />
      <GuideOverlay />
      
      {/* TOP BAR */}
      <div className="h-10 border-b border-neutral-800 flex-shrink-0 z-20">
        <TopBar />
      </div>

      <div className="flex flex-1 overflow-hidden">

        {/* LEFT TOOLBAR — Desktop visible */}
        <div className="hidden md:flex w-12 border-r border-neutral-800 bg-neutral-950 flex-col z-10">
           <div className="h-10 flex items-center justify-center border-b border-neutral-800 w-full flex-shrink-0">
             <Logo className="w-6 h-6" />
           </div>
          <LeftToolbar />
        </div>

        {/* CANVAS */}
        <div className="flex-1 overflow-hidden flex items-center justify-center bg-neutral-900 relative">
          <CanvasViewport />
        </div>

        {/* RIGHT PANELS — Desktop only */}
        <div className="hidden md:block w-[280px] border-l border-neutral-800 bg-neutral-950 overflow-y-auto z-10">
          <RightPanels />
        </div>

      </div>

      {/* BOTTOM TOOLBAR — Mobile only */}
      <div className="md:hidden h-14 border-t border-neutral-800 bg-neutral-950 z-20">
        <LeftToolbar mobile />
      </div>

      {/* TIMELINE — Desktop only */}
      <div className="hidden md:flex h-28 border-t border-neutral-800 bg-neutral-950 z-10">
        <BottomTimeline />
      </div>
      
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
