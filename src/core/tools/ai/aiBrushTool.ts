// src/core/tools/ai/aiBrushTool.ts
"use client";

import type { Tool, PointerData, ToolContext } from "../ToolBase";
import { brushMask } from "@/core/rendering/brushUtils";
import { useEditorStore } from "@/state/useEditorStore";
import { useBrushSettings } from "@/state/useBrushSettings";
import { runAIBrush, exportRegionCanvas } from "@/core/ai/aiBrushPipelines";

// This creates a generic AI brush tool based on an ID
export function createAIBrushTool(id: string, label: string): Tool {
    let drawing = false;
    let strokeMask: ImageData | null = null;
    let strokeBounds = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity };

    const resetStroke = () => {
        strokeMask = null;
        strokeBounds = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity };
    };

    const updateBounds = (x: number, y: number, radius: number) => {
        strokeBounds.x1 = Math.min(strokeBounds.x1, x - radius);
        strokeBounds.y1 = Math.min(strokeBounds.y1, y - radius);
        strokeBounds.x2 = Math.max(strokeBounds.x2, x + radius);
        strokeBounds.y2 = Math.max(strokeBounds.y2, y + radius);
    };

    const paintToMask = (x: number, y: number) => {
        if (!strokeMask) return;
        const { size, hardness } = useBrushSettings.getState();
        const radius = size / 2;
        const intX = Math.floor(x);
        const intY = Math.floor(y);

        updateBounds(x, y, radius);

        for (let j = -radius; j <= radius; j++) {
            for (let i = -radius; i <= radius; i++) {
                const mx = intX + i;
                const my = intY + j;

                if (mx < 0 || my < 0 || mx >= strokeMask.width || my >= strokeMask.height) {
                    continue;
                }

                const falloff = brushMask(radius, hardness, i, j);
                if (falloff > 0) {
                    const idx = (my * strokeMask.width + mx) * 4;
                    // Paint white onto the mask
                    strokeMask.data[idx] = 255;
                    strokeMask.data[idx + 1] = 255;
                    strokeMask.data[idx + 2] = 255;
                    // Use falloff for alpha to get a soft mask
                    strokeMask.data[idx + 3] = Math.max(strokeMask.data[idx + 3], falloff * 255);
                }
            }
        }
    };

    const onPointerDown = (e: PointerData, ctx: ToolContext) => {
        if (e.buttons !== 1) return;
        const { document: doc } = useEditorStore.getState();
        if (!doc) return;

        drawing = true;
        resetStroke();
        strokeMask = new ImageData(doc.meta.width, doc.meta.height);
        
        paintToMask(e.x, e.y);
        ctx.setDocument({ ...doc }); // Trigger re-render to show preview
    };

    const onPointerMove = (e: PointerData, ctx: ToolContext) => {
        if (!drawing || e.buttons !== 1) return;
        paintToMask(e.x, e.y);
        ctx.setDocument({ ...ctx.document! });
    };

    const onPointerUp = async (e: PointerData, ctx: ToolContext) => {
        if (!drawing) return;
        drawing = false;

        if (!strokeMask) return;

        const bounds = {
            x: Math.floor(strokeBounds.x1),
            y: Math.floor(strokeBounds.y1),
            width: Math.ceil(strokeBounds.x2 - strokeBounds.x1),
            height: Math.ceil(strokeBounds.y2 - strokeBounds.y1),
        };

        if (bounds.width <= 0 || bounds.height <= 0) return;

        const regionCanvas = exportRegionCanvas(bounds);
        
        // Crop the stroke mask to the bounds
        const croppedMask = new ImageData(bounds.width, bounds.height);
        const maskCtx = document.createElement('canvas').getContext('2d')!;
        maskCtx.canvas.width = strokeMask.width;
        maskCtx.canvas.height = strokeMask.height;
        maskCtx.putImageData(strokeMask, 0, 0);
        croppedMask.data.set(maskCtx.getImageData(bounds.x, bounds.y, bounds.width, bounds.height).data);

        await runAIBrush(id, {
            baseImage: regionCanvas,
            strokeMask: croppedMask,
            prompt: "A user prompt for the fill brush would go here", // Placeholder
            settings: {}, // Placeholder
        });

        resetStroke();
        ctx.setDocument({ ...ctx.document! }); // Final refresh
    };

    const renderOverlay = (ctx2d: CanvasRenderingContext2D, toolCtx: ToolContext) => {
        if (strokeMask) {
            const canvas = document.createElement('canvas');
            canvas.width = strokeMask.width;
            canvas.height = strokeMask.height;
            const maskCtx = canvas.getContext('2d')!;
            maskCtx.putImageData(strokeMask, 0, 0);

            ctx2d.globalAlpha = 0.5;
            ctx2d.fillStyle = 'rgba(255,0,255,0.5)'; // Use a magenta overlay for the mask
            ctx2d.drawImage(canvas, 0, 0);
            ctx2d.globalAlpha = 1.0;
        }
    };

    return {
        id,
        label,
        cursor: 'crosshair',
        onPointerDown,
        onPointerMove,
        onPointerUp,
        renderOverlay,
    };
}
