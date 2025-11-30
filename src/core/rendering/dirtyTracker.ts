// src/core/rendering/dirtyTracker.ts
let dirty = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity };

export function markDirty(x: number, y: number, w: number, h: number) {
  dirty.x1 = Math.min(dirty.x1, x);
  dirty.y1 = Math.min(dirty.y1, y);
  dirty.x2 = Math.max(dirty.x2, x + w);
  dirty.y2 = Math.max(dirty.y2, y + h);
}

export function getDirtyRegion() {
  if (dirty.x1 >= dirty.x2 || dirty.y1 >= dirty.y2) {
    return null;
  }
  return {
    x1: Math.floor(dirty.x1),
    y1: Math.floor(dirty.y1),
    x2: Math.ceil(dirty.x2),
    y2: Math.ceil(dirty.y2)
  };
}

export function clearDirty() {
  dirty = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity };
}
