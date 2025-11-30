"use client";

import { LayersPanel } from "./LayersPanel";

export function RightPanels() {
  return (
    <div className="h-full flex flex-col p-3">
      <LayersPanel />

      <div className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
        Properties panel coming soon…
      </div>
    </div>
  );
}
