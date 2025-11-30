// src/core/rendering/renderer.ts

export function renderDocument(ctx: CanvasRenderingContext2D) {
  // will render layers later
  ctx.fillStyle = "#444";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}
