
"use client";

import { useGuideStore } from "@/state/useGuideStore";

export function useSnap() {
  const { hGuides, vGuides, snapEnabled } = useGuideStore();

  function snapPosition(x: number, y: number) {
    if (!snapEnabled) return { x, y };

    const snappedX = vGuides.find((g) => Math.abs(g - x) < 6) ?? x;
    const snappedY = hGuides.find((g) => Math.abs(g - y) < 6) ?? y;

    return { x: snappedX, y: snappedY };
  }

  return { snapPosition };
}
