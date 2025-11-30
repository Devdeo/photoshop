// src/core/filters/box.ts
export function boxBlur(canvas: HTMLCanvasElement, size: number) {
  if (size <= 0) return canvas;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // CSS blur is typically Gaussian, but for small values it approximates a box blur
  // and is very fast. A true box blur requires manual pixel manipulation.
  ctx.filter = `blur(${size}px)`;
  
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = canvas.width;
  tempCanvas.height = canvas.height;
  const tctx = tempCanvas.getContext("2d");
  if (!tctx) {
      ctx.filter = 'none';
      return canvas;
  }

  tctx.drawImage(canvas, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.filter = 'none'; // reset filter before drawing back
  ctx.drawImage(tempCanvas, 0, 0);

  return canvas;
}
