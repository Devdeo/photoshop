// src/core/rendering/colorspace.ts

/**
 * Converts a single sRGB channel value (0-1) to a linear RGB value.
 */
export function sRGBToLinear(c: number): number {
  if (c <= 0.04045) {
    return c / 12.92;
  }
  return Math.pow((c + 0.055) / 1.055, 2.4);
}

/**
 * Converts a single linear RGB channel value (0-1) to an sRGB value.
 */
export function linearToSRGB(c: number): number {
  if (c <= 0.0031308) {
    return c * 12.92;
  }
  return 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

/**
 * Converts an entire ImageData buffer from sRGB to linear.
 * This is a destructive operation on the buffer.
 */
export function convertBufferToLinear(imageData: ImageData): void {
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = sRGBToLinear(data[i] / 255) * 255;
    data[i + 1] = sRGBToLinear(data[i + 1] / 255) * 255;
    data[i + 2] = sRGBToLinear(data[i + 2] / 255) * 255;
  }
}

/**
 * Converts an entire ImageData buffer from linear to sRGB.
 * This is a destructive operation on the buffer.
 */
export function convertBufferToSRGB(imageData: ImageData): void {
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = linearToSRGB(data[i] / 255) * 255;
    data[i + 1] = linearToSRGB(data[i + 1] / 255) * 255;
    data[i + 2] = linearToSRGB(data[i + 2] / 255) * 255;
  }
}
