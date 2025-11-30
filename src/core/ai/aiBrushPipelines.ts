// src/core/ai/aiBrushPipelines.ts
import { loadImageAsBitmap } from "@/core/file/imageLoader";
import { setBitmap } from "@/core/rendering/bitmapStore";
import type { AnyLayer, RasterLayer } from "../document/types";
import { useEditorStore } from "@/state/useEditorStore";
import { renderDocument } from "../rendering/renderer";

export interface AIBrushContext {
    baseImage: HTMLCanvasElement;
    strokeMask: ImageData;
    prompt?: string;
    settings: Record<string, any>;
}

export interface AIBrushResult {
    type: "layer";
    dataURL: string;
    newLayerId: string;
}

// Mock function to simulate an AI pipeline call
async function mockAIPipeline(mode: string, context: AIBrushContext): Promise<AIBrushResult> {
    console.log(`Running mock AI pipeline for mode: ${mode}`, context);

    const resultCanvas = document.createElement('canvas');
    resultCanvas.width = context.baseImage.width;
    resultCanvas.height = context.baseImage.height;
    const ctx = resultCanvas.getContext('2d')!;

    // For demonstration, we'll do something simple.
    // A real implementation would send data to a server (e.g., a Genkit flow).

    if (mode === 'aiRemoveBrush' || mode === 'aiFillBrush') {
        // Simulate inpainting by blending a color
        ctx.drawImage(context.baseImage, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = mode === 'aiRemoveBrush' ? 'rgba(128,128,128,0.5)' : 'rgba(100, 200, 100, 0.7)'; // Gray for remove, green for fill
        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = context.strokeMask.width;
        maskCanvas.height = context.strokeMask.height;
        maskCanvas.getContext('2d')?.putImageData(context.strokeMask, 0, 0);
        ctx.drawImage(maskCanvas, 0, 0);
    } else {
        // Default: return a semi-transparent colored overlay
        ctx.fillStyle = 'rgba(255, 0, 255, 0.3)'; // Magenta overlay for other effects
        ctx.fillRect(0, 0, resultCanvas.width, resultCanvas.height);
    }
    
    return new Promise(resolve => {
        setTimeout(() => { // Simulate network latency
            const dataURL = resultCanvas.toDataURL();
            const newLayerId = `ai-result-${crypto.randomUUID().slice(0, 6)}`;
            resolve({
                type: 'layer',
                dataURL,
                newLayerId,
            });
        }, 1000); // 1 second delay
    });
}

export async function runAIBrush(mode: string, context: AIBrushContext): Promise<void> {
    const { addNewLayer, setDocument, document: doc } = useEditorStore.getState();

    if (!doc) return;

    // Show a loading state or toast here
    console.log("AI Brush task started...");

    try {
        const result = await mockAIPipeline(mode, context);

        const blob = await (await fetch(result.dataURL)).blob();
        const file = new File([blob], "ai_result.png", { type: "image/png" });

        const bitmap = await loadImageAsBitmap(file);

        const bitmapId = `bitmap-${result.newLayerId}`;
        setBitmap(bitmapId, bitmap);

        const newLayer: RasterLayer = {
            id: result.newLayerId,
            name: "AI Result",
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

        addNewLayer(newLayer);

    } catch (error) {
        console.error("AI Brush task failed:", error);
        // Show an error toast
    } finally {
        console.log("AI Brush task finished.");
    }
}

export function exportRegionCanvas(bounds: { x: number, y: number, width: number, height: number }): HTMLCanvasElement {
    const doc = useEditorStore.getState().document;
    if (!doc) throw new Error("No document to export from");

    const canvas = document.createElement('canvas');
    canvas.width = bounds.width;
    canvas.height = bounds.height;
    const ctx = canvas.getContext('2d')!;

    // Create a temporary canvas with the full document render
    const fullCanvas = document.createElement('canvas');
    fullCanvas.width = doc.meta.width;
    fullCanvas.height = doc.meta.height;
    const fullCtx = fullCanvas.getContext('2d')!;

    // Render the whole document flattened
    renderDocument(fullCtx, doc, null, 0);

    // Copy the specific region
    ctx.drawImage(fullCanvas, bounds.x, bounds.y, bounds.width, bounds.height, 0, 0, bounds.width, bounds.height);

    return canvas;
}