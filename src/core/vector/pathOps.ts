import type { VecPath, VecPoint } from "./vecTypes";

const HANDLE_HIT_RADIUS = 8;

export function createPath(): VecPath {
  return {
    id: crypto.randomUUID(),
    closed: false,
    points: [],
  };
}

export function addPoint(path: VecPath, x: number, y: number) {
  const p: VecPoint = {
    x,
    y,
    cx1: x,
    cy1: y,
    cx2: x,
    cy2: y,
    smooth: true,
    selected: false,
  };
  path.points.push(p);
}

export function hitTestPoint(path: VecPath, x: number, y: number) {
  for (let i = 0; i < path.points.length; i++) {
    const p = path.points[i];
    const d = Math.hypot(p.x - x, p.y - y);
    if (d <= HANDLE_HIT_RADIUS) {
      return { type: "anchor" as const, index: i };
    }
  }
  return null;
}

export function hitTestHandles(path: VecPath, x: number, y: number) {
  for (let i = 0; i < path.points.length; i++) {
    const p = path.points[i];

    const d1 = Math.hypot(p.cx1 - x, p.cy1 - y);
    if (d1 <= HANDLE_HIT_RADIUS) {
      return { type: "handleIn" as const, index: i };
    }

    const d2 = Math.hypot(p.cx2 - x, p.cy2 - y);
    if (d2 <= HANDLE_HIT_RADIUS) {
      return { type: "handleOut" as const, index: i };
    }
  }
  return null;
}
