import { VecPath, VecPoint } from "./vecTypes";

export function createShapePath(type: string, x: number, y: number, w: number, h: number, options: any = {}): VecPath {
  const path: VecPath = {
    id: crypto.randomUUID(),
    closed: true,
    points: []
  };

  if (type === "rect") {
    // sharp rectangle
    const pts = [
      { x, y },
      { x: x + w, y },
      { x: x + w, y: y + h },
      { x, y: y + h },
    ];

    pts.forEach(p => {
      path.points.push({
        x: p.x,
        y: p.y,
        cx1: p.x,
        cy1: p.y,
        cx2: p.x,
        cy2: p.y,
        smooth: false,
      });
    });
  }

  if (type === "roundRect") {
    const r = options.radius ?? Math.min(w, h) * 0.2;
    // 8 points (rounded rectangle)
    const pts = [
      { x: x + r, y },
      { x: x + w - r, y },

      { x: x + w, y: y + r },
      { x: x + w, y: y + h - r },

      { x: x + w - r, y: y + h },
      { x: x + r, y: y + h },

      { x: x, y: y + h - r },
      { x: x, y: y + r },
    ];

    pts.forEach(p => {
      path.points.push({
        x: p.x,
        y: p.y,
        cx1: p.x,
        cy1: p.y,
        cx2: p.x,
        cy2: p.y,
        smooth: true,
      });
    });
  }

  if (type === "ellipse") {
    const cx = x + w / 2;
    const cy = y + h / 2;
    const rx = w / 2;
    const ry = h / 2;
    const steps = 24;

    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const px = cx + Math.cos(a) * rx;
      const py = cy + Math.sin(a) * ry;

      path.points.push({
        x: px,
        y: py,
        cx1: px,
        cy1: py,
        cx2: px,
        cy2: py,
        smooth: true,
      });
    }
  }

  if (type === "polygon") {
    const sides = options.sides ?? 5;
    const cx = x + w / 2;
    const cy = y + h / 2;
    const r = Math.min(w, h) / 2;

    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;

      path.points.push({
        x: px,
        y: py,
        cx1: px,
        cy1: py,
        cx2: px,
        cy2: py,
        smooth: false,
      });
    }
  }

  if (type === "star") {
    const spikes = options.spikes ?? 5;
    const inset = options.inset ?? 0.5;

    const cx = x + w / 2;
    const cy = y + h / 2;
    const rOuter = Math.min(w, h) / 2;
    const rInner = rOuter * inset;

    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? rOuter : rInner;
      const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;

      path.points.push({
        x: px,
        y: py,
        cx1: px,
        cy1: py,
        cx2: px,
        cy2: py,
        smooth: false,
      });
    }
  }

  return path;
}