import { getBitmap, setBitmap } from "@/core/rendering/bitmapStore";
import type { DocumentState, RasterLayer } from "@/core/document/types";

export function applyCropToDocument(
  doc: DocumentState,
  cropBox: { x: number; y: number; width: number; height: number }
): DocumentState {
  const { x, y, width, height } = cropBox;

  const newLayers = { ...doc.layers };

  for (const id of doc.layerOrder) {
    const layer = newLayers[id];

    if (layer.type === "raster") {
      const bmp = getBitmap(layer.bitmapId);
      if (!bmp) continue;

      const newBmp = new ImageData(width, height);
      for (let j = 0; j < height; j++) {
        for (let i = 0; i < width; i++) {
          const sx = i + x;
          const sy = j + y;

          if (sx < 0 || sy < 0 || sx >= bmp.width || sy >= bmp.height)
            continue;

          const si = (sy * bmp.width + sx) * 4;
          const di = (j * width + i) * 4;

          newBmp.data[di] = bmp.data[si];
          newBmp.data[di + 1] = bmp.data[si + 1];
          newBmp.data[di + 2] = bmp.data[si + 2];
          newBmp.data[di + 3] = bmp.data[si + 3];
        }
      }

      setBitmap(layer.bitmapId, newBmp);

      layer.position = { x: 0, y: 0 };
      layer.size = { width, height };
    } else {
      // text / vector layers reposition simply
      layer.position.x -= x;
      layer.position.y -= y;
    }
  }

  const newDoc: DocumentState = {
    ...doc,
    meta: {
      ...doc.meta,
      width,
      height,
      updatedAt: Date.now(),
    },
    layers: newLayers,
  };

  return newDoc;
}
