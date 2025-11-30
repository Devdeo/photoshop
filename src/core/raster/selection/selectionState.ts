// src/core/raster/selection/selectionState.ts
// Holds an ImageData mask for selection, same size as document

let currentMask: ImageData | null = null;

export function createEmptyMask(w: number, h: number) {
  if (!currentMask || currentMask.width !== w || currentMask.height !== h) {
    console.log(`Creating new selection mask ${w}x${h}`);
    currentMask = new ImageData(w, h);
  }
}

export function getSelectionMask() {
  return currentMask;
}

export function clearSelection() {
  if (currentMask) {
    currentMask.data.fill(0);
  }
}

export function setSelectionPixel(x: number, y: number, v: number) {
  if (!currentMask) return;
  const ix = Math.floor(x);
  const iy = Math.floor(y);

  if (ix < 0 || iy < 0 || ix >= currentMask.width || iy >= currentMask.height)
    return;

  const idx = (iy * currentMask.width + ix) * 4;
  currentMask.data[idx] = v; // R
  currentMask.data[idx + 1] = v; // G
  currentMask.data[idx + 2] = v; // B
  currentMask.data[idx + 3] = 255; // A
}
