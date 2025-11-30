
"use client";

import { useGuideStore } from "@/state/useGuideStore";

interface RulersProps {
  onCreateGuide: (direction: "horizontal" | "vertical", position: number) => void;
}

export default function Rulers({ onCreateGuide }: RulersProps) {
  const showRulers = useGuideStore((s) => s.showRulers);

  if (!showRulers) return null;

  return (
    <>
      {/* Top ruler */}
      <div
        className="absolute top-0 left-5 h-5 bg-card border-b border-border select-none cursor-row-resize"
        style={{ right: "20rem" }}
        onMouseDown={(e) => {
          // Adjust for component's top offset if it has one
          onCreateGuide("horizontal", e.clientY - 20); 
        }}
      />

      {/* Left ruler */}
      <div
        className="absolute top-5 left-0 w-5 bg-card border-r border-border select-none cursor-col-resize"
        style={{ bottom: "7rem" }}
        onMouseDown={(e) => {
          // Adjust for component's left offset
          onCreateGuide("vertical", e.clientX - 20); 
        }}
      />
    </>
  );
}
