import { getBitmap } from "@/core/rendering/bitmapStore";
import type { LayerMask } from "@/core/document/types";

export function applyMaskToBitmap(
  base: ImageData,
  maskLayer: LayerMask
): ImageData {
  const mask = getBitmap(maskLayer.bitmapId);
  if (!mask) return base;

  const w = base.width;
  const h = base.height;
  const out = new ImageData(w, h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const m =
        x < mask.width && y < mask.height
          ? mask.data[(y * mask.width + x) * 4] / 255 // 0–1
          : 1;

      out.data[i] = base.data[i];
      out.data[i + 1] = base.data[i + 1];
      out.data[i + 2] = base.data[i + 2];
      out.data[i + 3] = base.data[i + 3] * m;
    }
  }

  return out;
}
