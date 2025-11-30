
import type { AdjustmentLayer } from "./adjustmentTypes";

export function applyAdjustments(
  image: ImageData,
  adj: AdjustmentLayer
): ImageData {
  const out = new ImageData(image.width, image.height);

  const b = adj.brightness;
  const c = adj.contrast;
  const e = adj.exposure;
  const s = adj.saturation;

  for (let i = 0; i < image.data.length; i += 4) {
    let r = image.data[i] / 255;
    let g = image.data[i + 1] / 255;
    let b0 = image.data[i + 2] / 255;
    let a = image.data[i + 3];

    // exposure
    r = r * Math.pow(2, e);
    g = g * Math.pow(2, e);
    b0 = b0 * Math.pow(2, e);

    // brightness
    r += b;
    g += b;
    b0 += b;

    // contrast
    r = ((r - 0.5) * (1 + c)) + 0.5;
    g = ((g - 0.5) * (1 + c)) + 0.5;
    b0 = ((b0 - 0.5) * (1 + c)) + 0.5;

    // saturation
    const gray = (r + g + b0) / 3;
    r = r + (r - gray) * s;
    g = g + (g - gray) * s;
    b0 = b0 + (b0 - gray) * s;

    out.data[i] = Math.max(0, Math.min(1, r)) * 255;
    out.data[i + 1] = Math.max(0, Math.min(1, g)) * 255;
    out.data[i + 2] = Math.max(0, Math.min(1, b0)) * 255;
    out.data[i + 3] = a;
  }

  return out;
}
