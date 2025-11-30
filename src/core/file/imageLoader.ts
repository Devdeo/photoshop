// src/core/file/imageLoader.ts
import { setBitmap } from "../rendering/bitmapStore";
import type { RasterLayer } from "@/core/document/types";

export async function loadImageAsBitmap(file: File): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, img.width, img.height);
      resolve(imageData);
      URL.revokeObjectURL(img.src);
    };
    img.onerror = (err) => {
        reject(err);
        URL.revokeObjectURL(img.src);
    }
    img.src = URL.createObjectURL(file);
  });
}

export async function createRasterLayerFromFile(file: File): Promise<RasterLayer> {
  const bitmap = await loadImageAsBitmap(file);

  const id = "layer-" + crypto.randomUUID().slice(0, 6);
  const bitmapId = "bitmap-" + id;

  setBitmap(bitmapId, bitmap);

  return {
    id,
    name: file.name,
    type: "raster",
    visible: true,
    opacity: 1,
    blendMode: "normal",
    bitmapId,
    position: { x: 0, y: 0 },
    size: { width: bitmap.width, height: bitmap.height },
    rotation: 0,
    styles: {},
    filters: {},
  };
}
