// src/core/file/projectSerializer.ts
import type { DocumentState, AnyLayer } from "@/core/document/types";
import { getBitmap } from "../rendering/bitmapStore";
import { downloadBlob } from "@/utils/download";

// This is a simplified serialization. A real implementation would be more robust.
// It deeply clones layers and other properties, which can be slow.
function serializeLayer(layer: AnyLayer): any {
  // We can add more specific serialization logic per layer type if needed
  return structuredClone(layer);
}

export function serializeDocument(doc: DocumentState) {
    const serializedLayers: Record<string, any> = {};
    const bitmapsToEmbed: Record<string, string> = {};

    for (const id of Object.keys(doc.layers)) {
        const layer = doc.layers[id];
        serializedLayers[id] = serializeLayer(layer);

        if (layer.type === 'raster') {
            const bmp = getBitmap(layer.bitmapId);
            if (bmp && !bitmapsToEmbed[layer.bitmapId]) {
                const canvas = document.createElement("canvas");
                canvas.width = bmp.width;
                canvas.height = bmp.height;
                const ctx = canvas.getContext("2d");
                if (ctx) {
                    ctx.putImageData(bmp, 0, 0);
                    bitmapsToEmbed[layer.bitmapId] = canvas.toDataURL("image/png");
                }
            }
        }
        // Could handle smart objects here by recursively serializing their sourceDoc
    }
    
    return {
        version: 1,
        document: {
            ...doc,
            layers: serializedLayers,
        },
        bitmaps: bitmapsToEmbed,
        meta: {
            createdAt: new Date(doc.meta.createdAt).toISOString(),
            modifiedAt: new Date().toISOString(),
            app: "PIXFLOW",
            appVersion: "1.0.0"
        }
    }
}


export function saveProject(doc: DocumentState) {
  const projectData = serializeDocument(doc);
  const jsonString = JSON.stringify(projectData, null, 2);
  const blob = new Blob([jsonString], { type: "application/x-pixflow-project+json" });
  
  const filename = `${doc.meta.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pfxproj`;
  downloadBlob(blob, filename);
}
