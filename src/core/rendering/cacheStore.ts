// src/core/rendering/cacheStore.ts
const layerCache: Record<string, HTMLCanvasElement> = {};

export function getLayerCache(id: string) {
  return layerCache[id] || null;
}

export function setLayerCache(id: string, canvas: HTMLCanvasElement) {
  layerCache[id] = canvas;
}

export function clearLayerCache(id: string) {
  delete layerCache[id];
}

export function clearAllLayerCache() {
  for (const k in layerCache) delete layerCache[k];
}
