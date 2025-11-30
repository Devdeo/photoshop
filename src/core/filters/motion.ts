// src/core/filters/motion.ts
export function motionBlur(canvas: HTMLCanvasElement, angle: number, distance: number) {
  if (distance <= 0) return canvas;

  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  
  const rad = angle * (Math.PI / 180);
  const w = canvas.width;
  const h = canvas.height;

  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = w;
  tempCanvas.height = h;
  const tempCtx = tempCanvas.getContext("2d");
  if (!tempCtx) return canvas;

  tempCtx.drawImage(canvas, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const steps = Math.max(1, Math.floor(distance));
  ctx.globalAlpha = 1 / steps;

  for (let i = 0; i < steps; i++) {
    const dx = Math.cos(rad) * (i / (steps -1 || 1)) * distance;
    const dy = Math.sin(rad) * (i / (steps -1 || 1)) * distance;
    ctx.drawImage(tempCanvas, dx, dy);
  }
  
  ctx.globalAlpha = 1.0;

  return canvas;
}
