// src/core/filters/convolution.ts

export function convolve(
  src: ImageData,
  kernel: number[],
  kernelSize: number
): ImageData {
  const w = src.width;
  const h = src.height;
  const out = new ImageData(w, h);
  const half = Math.floor(kernelSize / 2);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0,
        g = 0,
        b = 0,
        a = 0;

      for (let ky = -half; ky <= half; ky++) {
        for (let kx = -half; kx <= half; kx++) {
          const sx = Math.min(w - 1, Math.max(0, x + kx));
          const sy = Math.min(h - 1, Math.max(0, y + ky));
          const si = (sy * w + sx) * 4;

          const k =
            kernel[(ky + half) * kernelSize + (kx + half)];

          r += src.data[si] * k;
          g += src.data[si + 1] * k;
          b += src.data[si + 2] * k;
          a += src.data[si + 3] * k;
        }
      }

      const di = (y * w + x) * 4;
      out.data[di] = Math.max(0, Math.min(255, r));
      out.data[di + 1] = Math.max(0, Math.min(255, g));
      out.data[di + 2] = Math.max(0, Math.min(255, b));
      out.data[di + 3] = Math.max(0, Math.min(255, a));
    }
  }

  return out;
}
