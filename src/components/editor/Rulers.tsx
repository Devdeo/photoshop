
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
        className="absolute top-0 left-12 h-5 bg-neutral-950 border-b border-neutral-800 select-none cursor-row-resize z-30"
        style={{ right: "16rem" }} // width of right panel
        onMouseDown={(e) => {
          onCreateGuide("horizontal", e.clientY - 20); 
        }}
      />

      {/* Left ruler */}
      <div
        className="absolute top-10 left-0 w-5 bg-neutral-950 border-r border-neutral-800 select-none cursor-col-resize z-30"
        style={{ bottom: "7rem" }} // height of bottom timeline
        onMouseDown={(e) => {
          onCreateGuide("vertical", e.clientX - 20); 
        }}
      />
    </>
  );
}
