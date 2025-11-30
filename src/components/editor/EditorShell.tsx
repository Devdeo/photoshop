"use client";

import { TopBar } from "./TopBar";
import { LeftToolbar } from "./LeftToolbar";
import { RightPanels } from "./RightPanels";
import { CanvasViewport } from "./CanvasViewport";
import { BottomTimeline } from "./BottomTimeline";

interface EditorShellProps {
  projectId: string;
}

export function EditorShell({ projectId }: EditorShellProps) {
  return (
    <div className="flex flex-col h-screen w-screen bg-muted overflow-hidden">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <LeftToolbar />
        <main className="flex-1 flex flex-col">
          <CanvasViewport />
          <BottomTimeline />
        </main>
        <RightPanels />
      </div>
    </div>
  );
}
