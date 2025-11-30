// src/core/raster/painting/smudgeKernel.ts
export function sampleAround(
  bmp: ImageData,
  x: number,
  y: number,
  radius: number
) {
  const w = bmp.width;
  const h = bmp.height;

  let r = 0, g = 0, b = 0, a = 0;
  let count = 0;

  for (let j = -radius; j <= radius; j++) {
    for (let i = -radius; i <= radius; i++) {
      const xx = x + i;
      const yy = y + j;

      if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;

      const offs = (yy * w + xx) * 4;
      r += bmp.data[offs];
      g += bmp.data[offs + 1];
      b += bmp.data[offs + 2];
      a += bmp.data[offs + 3];
      count++;
    }
  }

  if (count === 0) return [0, 0, 0, 0];
  return [r / count, g / count, b / count, a / count];
}
