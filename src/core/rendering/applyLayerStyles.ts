
import type { AnyLayer } from "@/core/document/types";

function hexWithAlpha(hex: string, alpha: number) {
    if (!hex || typeof hex !== 'string') return `rgba(0,0,0,0)`;
    if (hex.length === 7) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `rgba(${r},${g},${b},${alpha})`;
    }
    return hex;
}
  
export async function applyLayerStyles(ctx: CanvasRenderingContext2D, layer: AnyLayer, drawLayerFn: (c: CanvasRenderingContext2D, outlineOnly?: boolean) => Promise<void>) {
    const { styles } = layer;
  
    // Create a temporary canvas to draw the layer content
    const layerCanvas = document.createElement("canvas");
    layerCanvas.width = ctx.canvas.width;
    layerCanvas.height = ctx.canvas.height;
    const layerCtx = layerCanvas.getContext("2d");
  
    if (!layerCtx) return;
  
    // 1. Draw the original content
    await drawLayerFn(layerCtx);
  
    // Create another canvas for effects
    const effectsCanvas = document.createElement("canvas");
    effectsCanvas.width = ctx.canvas.width;
    effectsCanvas.height = ctx.canvas.height;
    const effectsCtx = effectsCanvas.getContext("2d");
  
    if (!effectsCtx) return;
  
    // Apply effects
    if (styles) {
      // Drop Shadow & Outer Glow are drawn first
      if (styles.dropShadow?.enabled) {
        const s = styles.dropShadow;
        const rad = (s.angle - 90) * (Math.PI / 180);
        effectsCtx.shadowColor = hexWithAlpha(s.color, s.opacity);
        effectsCtx.shadowBlur = s.blur;
        effectsCtx.shadowOffsetX = Math.cos(rad) * s.distance;
        effectsCtx.shadowOffsetY = Math.sin(rad) * s.distance;
      } else if (styles.outerGlow?.enabled) {
        const g = styles.outerGlow;
        effectsCtx.shadowBlur = g.size;
        effectsCtx.shadowColor = hexWithAlpha(g.color, g.opacity);
      }
      if (styles.dropShadow?.enabled || styles.outerGlow?.enabled) {
        effectsCtx.drawImage(layerCanvas, 0, 0);
        effectsCtx.shadowColor = "transparent";
        effectsCtx.shadowBlur = 0;
        effectsCtx.shadowOffsetX = 0;
        effectsCtx.shadowOffsetY = 0;
      }
    }
  
    // Draw the layer content on top of shadows/glows
    effectsCtx.drawImage(layerCanvas, 0, 0);
  
    if (styles) {
        // Inner Glow
        if (styles.innerGlow?.enabled) {
          const g = styles.innerGlow;
          effectsCtx.globalCompositeOperation = "source-atop";
          effectsCtx.shadowColor = hexWithAlpha(g.color, g.opacity);
          effectsCtx.shadowBlur = g.size;
          effectsCtx.shadowOffsetX = ctx.canvas.width;
          effectsCtx.shadowOffsetY = 0;
          effectsCtx.drawImage(layerCanvas, -ctx.canvas.width, 0);
          // reset shadows
          effectsCtx.shadowColor = "transparent";
          effectsCtx.shadowBlur = 0;
          effectsCtx.shadowOffsetX = 0;
          effectsCtx.shadowOffsetY = 0;
          effectsCtx.globalCompositeOperation = "source-over";
        }
    
        // Inner Shadow
        if (styles.innerShadow?.enabled) {
            const s = styles.innerShadow;
            const rad = (s.angle - 90) * (Math.PI / 180);
            effectsCtx.globalCompositeOperation = "source-atop";
            effectsCtx.shadowColor = hexWithAlpha(s.color, s.opacity);
            effectsCtx.shadowBlur = s.blur;
            effectsCtx.shadowOffsetX = Math.cos(rad) * s.distance + ctx.canvas.width;
            effectsCtx.shadowOffsetY = Math.sin(rad) * s.distance;
            effectsCtx.drawImage(layerCanvas, -ctx.canvas.width, 0);
            // reset shadows
            effectsCtx.shadowColor = "transparent";
            effectsCtx.shadowBlur = 0;
            effectsCtx.shadowOffsetX = 0;
            effectsCtx.shadowOffsetY = 0;
            effectsCtx.globalCompositeOperation = "source-over";
        }

      // Stroke
      if (styles.stroke?.enabled) {
        const s = styles.stroke;
        const strokeCanvas = document.createElement('canvas');
        strokeCanvas.width = ctx.canvas.width;
        strokeCanvas.height = ctx.canvas.height;
        const strokeCtx = strokeCanvas.getContext('2d');
        if (strokeCtx) {
            await drawLayerFn(strokeCtx, true); // this should just draw the path
            strokeCtx.strokeStyle = s.color;
            strokeCtx.lineWidth = s.size * 2; // Center stroke
            strokeCtx.stroke();
            if (s.position === 'inside') {
                strokeCtx.globalCompositeOperation = 'source-in';
                await drawLayerFn(strokeCtx, true);
            } else if (s.position === 'outside') {
                strokeCtx.globalCompositeOperation = 'source-out';
                await drawLayerFn(strokeCtx, true);
            }
            effectsCtx.drawImage(strokeCanvas, 0, 0);
        }
      }
  
      // Gradient Overlay
      if (styles.gradientOverlay?.enabled) {
        const g = styles.gradientOverlay;
        const gradient = ctx.createLinearGradient(0, 0, ctx.canvas.width, ctx.canvas.height); // simple for now
        g.colors.forEach(stop => gradient.addColorStop(stop.offset, stop.color));
        effectsCtx.globalCompositeOperation = "source-in";
        effectsCtx.fillStyle = gradient;
        effectsCtx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        effectsCtx.globalCompositeOperation = "source-over";
      }
    }
  
    // Finally, draw the result to the main context
    ctx.drawImage(effectsCanvas, 0, 0);
  }
