"use client";

import LayersPanel from "./LayersPanel";

export default function RightPanels() {
  return (
    <div className="h-full flex flex-col p-3">
      <LayersPanel />

      <div className="mt-4 border-t border-neutral-800 pt-3 text-xs text-neutral-400">
        Properties panel coming soon…
      </div>
    </div>
  );
}
