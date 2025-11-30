import type { VecPath, VecPoint } from "./vecTypes";

export function createPath(): VecPath {
  return {
    id: crypto.randomUUID(),
    closed: false,
    points: [],
  };
}

export function addPoint(path: VecPath, x: number, y: number) {
  const p: VecPoint = {
    x, y,
    cx1: x, cy1: y,
    cx2: x, cy2: y,
    smooth: true,
  };
  path.points.push(p);
}

export function hitTestPoint(path: VecPath, x: number, y: number) {
  for (let i = 0; i < path.points.length; i++) {
    const p = path.points[i];
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < 8) return { type: "point", index: i };
  }
  return null;
}
