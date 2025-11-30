// src/core/raster/selection/rectSelect.ts
export function rectSelectionMask(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  setPixel: (x: number, y: number) => void
) {
  const left = Math.floor(Math.min(x1, x2));
  const right = Math.floor(Math.max(x1, x2));
  const top = Math.floor(Math.min(y1, y2));
  const bottom = Math.floor(Math.max(y1, y2));

  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      setPixel(x, y);
    }
  }
}
