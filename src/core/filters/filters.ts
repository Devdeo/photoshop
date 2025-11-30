// src/core/filters/filters.ts

import { convolve } from "./convolution";

export function applyBlur(src: ImageData, strength = 1): ImageData {
  // simple 3x3 gaussian-ish kernel, scaled by strength
  const base = [
    1, 2, 1,
    2, 4, 2,
    1, 2, 1,
  ];
  const sum = base.reduce((a, b) => a + b, 0);
  const kernel = base.map((v) => (v / sum) * strength);

  return convolve(src, kernel, 3);
}

export function applySharpen(src: ImageData, amount = 1): ImageData {
  // simple sharpen kernel
  const k = [
    0, -1, 0,
    -1, 5, -1,
    0, -1, 0,
  ].map((v) => v * amount);

  return convolve(src, k, 3);
}

export function applyNoise(
  src: ImageData,
  amount = 0.1 // 0–1
): ImageData {
  const out = new ImageData(src.width, src.height);
  out.data.set(src.data);

  const intensity = amount * 255;

  for (let i = 0; i < out.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 2 * intensity;

    out.data[i] = clamp255(out.data[i] + n);
    out.data[i + 1] = clamp255(out.data[i + 1] + n);
    out.data[i + 2] = clamp255(out.data[i + 2] + n);
    // alpha unchanged
  }

  return out;
}

function clamp255(v: number) {
  return Math.max(0, Math.min(255, v));
}
