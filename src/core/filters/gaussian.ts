// src/core/filters/gaussian.ts
export function gaussianBlur(canvas: HTMLCanvasElement, radius: number) {
  if (radius <= 0) return canvas;

  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = canvas.width;
  tempCanvas.height = canvas.height;
  const tempCtx = tempCanvas.getContext("2d");
  if (!tempCtx) return canvas;

  // multi-pass blur for better performance and quality
  const passes = 3;
  for (let i = 0; i < passes; i++) {
    // horizontal blur
    tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
    tempCtx.filter = `blur(${radius}px 0)`;
    tempCtx.drawImage(i === 0 ? canvas : tempCanvas, 0, 0);
    
    // vertical blur
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.filter = `blur(0 ${radius}px)`;
    ctx.drawImage(tempCanvas, 0, 0);
  }
  ctx.filter = 'none';

  return canvas;
}
