// src/core/file/projectOpener.ts
import type { DocumentState } from "@/core/document/types";
import { setBitmap } from "../rendering/bitmapStore";

export async function openProject(file: File): Promise<DocumentState> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const text = e.target?.result as string;
        const projectData = JSON.parse(text);

        // TODO: Validate projectData against a schema

        const doc = projectData.document as DocumentState;
        
        // Rehydrate bitmaps
        if (projectData.bitmaps) {
            for (const [id, dataUrl] of Object.entries(projectData.bitmaps)) {
                const img = new Image();
                await new Promise<void>((resolveImg, rejectImg) => {
                    img.onload = () => {
                        const canvas = document.createElement("canvas");
                        canvas.width = img.width;
                        canvas.height = img.height;
                        const ctx = canvas.getContext("2d")!;
                        ctx.drawImage(img, 0, 0);
                        const imageData = ctx.getImageData(0, 0, img.width, img.height);
                        setBitmap(id as string, imageData);
                        resolveImg();
                    };
                    img.onerror = rejectImg;
                    img.src = dataUrl as string;
                });
            }
        }
        
        resolve(doc);
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => reject(err);

    reader.readAsText(file);
  });
}
