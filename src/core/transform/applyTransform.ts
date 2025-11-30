
import type { AnyLayer } from "@/core/document/types";

interface Transform {
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    rotation?: number;
}

export function applyTransform(layer: AnyLayer, transform: Transform): AnyLayer {
  return {
    ...layer,
    position: {
      x: transform.x ?? layer.position.x,
      y: transform.y ?? layer.position.y
    },
    size: {
      width: transform.width ?? layer.size.width,
      height: transform.height ?? layer.size.height
    },
    rotation: transform.rotation ?? layer.rotation
  };
}
