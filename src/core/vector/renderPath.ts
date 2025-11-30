import type { VecLayer } from "./vecTypes";

export function renderVectorLayer(
  ctx: CanvasRenderingContext2D,
  layer: VecLayer
) {
  ctx.save();
  ctx.globalAlpha = layer.opacity;

  if (!layer.paths) return;

  for (const path of layer.paths) {
    const pts = path.points;
    if (pts.length < 2) continue;

    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);

    for (let i = 1; i < pts.length; i++) {
      const p = pts[i];
      const prev = pts[i - 1];
      ctx.bezierCurveTo(
        prev.cx2, prev.cy2,
        p.cx1, p.cy1,
        p.x, p.y
      );
    }

    if (path.closed) ctx.closePath();

    if (layer.fill) {
      ctx.fillStyle = layer.fill;
      ctx.fill();
    }

    if (layer.strokeWidth > 0) {
      ctx.strokeStyle = layer.stroke;
      ctx.lineWidth = layer.strokeWidth;
      ctx.stroke();
    }
  }

  ctx.restore();
}
