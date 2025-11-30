// src/core/selection/marchingAnts.ts
// Generates marching ants pattern

export function drawMarchingAnts(
  ctx: CanvasRenderingContext2D,
  path: Path2D,
  time: number
) {
  ctx.save();

  // White dashes
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.lineDashOffset = -time;
  ctx.stroke(path);

  // Black dashes
  ctx.strokeStyle = "#000";
  ctx.lineDashOffset = -time + 4;
  ctx.stroke(path);

  ctx.restore();
}
