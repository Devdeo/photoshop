// src/core/rendering/bitmapStore.ts

// Each layer stores bitmap by id.
// Bitmaps are ImageData objects kept in memory.

const bitmapMap: Record<string, ImageData> = {};

export function ensureBitmap(id: string, w: number, h: number) {
  if (!bitmapMap[id]) {
    bitmapMap[id] = new ImageData(w, h);
  }
  return bitmapMap[id];
}

export function getBitmap(id: string): ImageData | null {
  return bitmapMap[id] || null;
}

export function setBitmap(id: string, bitmap: ImageData) {
  bitmapMap[id] = bitmap;
}

export function setPixel(
  bitmap: ImageData,
  x: number,
  y: number,
  r: number,
  g: number,
  b: number,
  a: number
) {
  if (x < 0 || y < 0 || x >= bitmap.width || y >= bitmap.height) return;
  const idx = (y * bitmap.width + x) * 4;
  bitmap.data[idx] = r;
  bitmap.data[idx + 1] = g;
  bitmap.data[idx + 2] = b;
  bitmap.data[idx + 3] = a;
}
