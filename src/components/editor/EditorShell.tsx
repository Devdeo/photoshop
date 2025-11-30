
"use client";

import { TopBar } from "./TopBar";
import { LeftToolbar } from "./LeftToolbar";
import { RightPanels } from "./RightPanels";
import { CanvasViewport } from "./CanvasViewport";
import { BottomTimeline } from "./BottomTimeline";
import useEditorInit from "@/hooks/useEditorInit";
import { Logo } from "../icons/logo";

interface EditorShellProps {
  projectId: string;
}

export function EditorShell({ projectId }: EditorShellProps) {
  useEditorInit(projectId);

  return (
    <div className="flex h-screen w-screen bg-muted overflow-hidden">
      <div className="flex flex-col w-14 border-r border-border bg-card">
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
          <BottomTimeline />
        </div>
      </main>

      <div className="w-80 border-l border-border bg-card">
        <RightPanels />
      </div>
    </div>
  );
}
