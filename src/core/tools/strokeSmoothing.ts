// src/core/tools/strokeSmoothing.ts

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function smoothPoints(
  last: { x: number; y: number },
  current: { x: number; y: number }
) {
  // simple smoothing
  return {
    x: lerp(last.x, current.x, 0.3),
    y: lerp(last.y, current.y, 0.3),
  };
}
