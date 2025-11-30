// src/core/tools/liquify/liquifyEngine.ts
export function applyLiquifyToBitmap(src: ImageData, disp: Float32Array): ImageData {
  const w = src.width;
  const h = src.height;
  const out = new ImageData(w, h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 2;
      const dx = disp[i];
      const dy = disp[i + 1];

      const sx = Math.max(0, Math.min(w - 1, Math.floor(x + dx)));
      const sy = Math.max(0, Math.min(h - 1, Math.floor(y + dy)));

      const si = (sy * w + sx) * 4;
      const di = (y * w + x) * 4;

      out.data[di] = src.data[si];
      out.data[di + 1] = src.data[si + 1];
      out.data[di + 2] = src.data[si + 2];
      out.data[di + 3] = src.data[si + 3];
    }
  }

  return out;
}
