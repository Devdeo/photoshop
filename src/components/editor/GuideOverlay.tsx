
"use client";

import { useGuideStore } from "@/state/useGuideStore";
import { useState } from "react";
import { useEditorStore } from "@/state/useEditorStore";

export default function GuideOverlay() {
  const { hGuides, vGuides, moveHGuide, moveVGuide, deleteHGuide, deleteVGuide, showGuides } =
    useGuideStore();
    
  const zoom = useEditorStore(s => s.zoom);
  const offset = useEditorStore(s => s.offset);

  const [dragging, setDragging] = useState<{type: 'h' | 'v', idx: number} | null>(null);

  if (!showGuides) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      {/* Horizontal guides */}
      {hGuides.map((g, idx) => (
        <div
          key={"hg-" + idx}
          className="absolute left-0 right-0 h-px bg-sky-400 cursor-row-resize pointer-events-auto"
          style={{ top: (g * zoom + offset.y) + "px", opacity: 0.8 }}
          onMouseDown={() => setDragging({ type: "h", idx })}
        />
      ))}

      {/* Vertical guides */}
      {vGuides.map((g, idx) => (
        <div
          key={"vg-" + idx}
          className="absolute top-0 bottom-0 w-px bg-sky-400 cursor-col-resize pointer-events-auto"
          style={{ left: (g * zoom + offset.x) + "px", opacity: 0.8 }}
          onMouseDown={() => setDragging({ type: "v", idx })}
        />
      ))}

      {/* Drag Handler */}
      {dragging && (
        <div
          className="fixed inset-0 z-50"
          onMouseMove={(e) => {
            if (!dragging) return;
            if (dragging.type === "h") {
                const newY = (e.clientY - offset.y) / zoom;
                moveHGuide(dragging.idx, newY);
            }
            if (dragging.type === "v") {
                const newX = (e.clientX - offset.x) / zoom;
                moveVGuide(dragging.idx, newX);
            }
          }}
          onMouseUp={(e) => {
            // Define a margin for deletion, e.g., 20px from edge
            const margin = 20;
            if (dragging.type === "h" && (e.clientY < margin || e.clientY > window.innerHeight - margin)) {
              deleteHGuide(dragging.idx);
            }
            if (dragging.type === "v" && (e.clientX < margin || e.clientX > window.innerWidth - margin)) {
              deleteVGuide(dragging.idx);
            }
            setDragging(null);
          }}
        />
      )}
    </div>
  );
}
