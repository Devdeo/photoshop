
import type { AnyLayer } from "@/core/document/types";

export function computeTransformBox(layer: AnyLayer) {
  const { x, y } = layer.position;
  const { width, height } = layer.size;
  const rot = layer.rotation * (Math.PI / 180);

  const cx = x + width / 2;
  const cy = y + height / 2;

  const corners = [
    { x: x,         y: y        },
    { x: x+width,   y: y        },
    { x: x+width,   y: y+height },
    { x: x,         y: y+height },
  ];

  const rotated = corners.map((p) => ({
    x: cx + (p.x - cx) * Math.cos(rot) - (p.y - cy) * Math.sin(rot),
    y: cy + (p.x - cx) * Math.sin(rot) + (p.y - cy) * Math.cos(rot),
  }));

  return rotated;
}
