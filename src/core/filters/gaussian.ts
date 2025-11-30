// src/core/filters/gaussian.ts
export function gaussianBlur(canvas: HTMLCanvasElement, radius: number) {
  if (radius <= 0) return canvas;

  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Use the built-in filter, which is hardware-accelerated on most browsers.
  ctx.filter = `blur(${radius}px)`;
  
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = canvas.width;
  tempCanvas.height = canvas.height;
  const tctx = tempCanvas.getContext("2d");
  if (!tctx) {
      ctx.filter = 'none';
      return canvas;
  }

  // Draw the blurred image to a temporary canvas to apply the effect
  tctx.drawImage(canvas, 0, 0);
  
  // Clear the original canvas and reset its filter
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.filter = 'none';
  
  // Draw the blurred image back to the original canvas
  ctx.drawImage(tempCanvas, 0, 0);

  return canvas;
}
