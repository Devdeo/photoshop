// src/core/raster/selection/lasso.ts
export function polygonSelectionMask(
  points: { x: number; y: number }[],
  w: number,
  h: number,
  setPixel: (x: number, y: number) => void
) {
  if (points.length < 3) return;

  // Find bounding box
  let minX = w,
    minY = h,
    maxX = 0,
    maxY = 0;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }

  // Ray-casting algorithm
  function inside(px: number, py: number) {
    let c = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const xi = points[i].x;
      const yi = points[i].y;
      const xj = points[j].x;
      const yj = points[j].y;

      const intersect =
        yi > py !== yj > py &&
        px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;

      if (intersect) c = !c;
    }
    return c;
  }

  // Iterate over bounding box for performance
  for (let y = Math.floor(minY); y < Math.ceil(maxY); y++) {
    for (let x = Math.floor(minX); x < Math.ceil(maxX); x++) {
      if (inside(x, y)) {
        setPixel(x, y);
      }
    }
  }
}
