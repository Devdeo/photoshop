// src/hooks/useEditorInit.ts
"use client";

import { useCallback } from "react";
import { useEditorStore } from "@/state/useEditorStore";
import type {
  DocumentState,
  RasterLayer,
} from "@/core/document/types";
import { ensureBitmap } from "@/core/rendering/bitmapStore";

export default function useEditorInit(projectId: string) {
  const document = useEditorStore((s) => s.document);
  const setDocument = useEditorStore((s) => s.setDocument);

  const initDocument = useCallback(() => {
    if (document) return;

    const now = Date.now();
    const width = 1280;
    const height = 720;

    const bitmapId = "background-bitmap";
    ensureBitmap(bitmapId, width, height);

    const baseLayer: RasterLayer = {
      id: "layer-1",
      name: "Background",
      type: "raster",
      visible: true,
      opacity: 1,
      blendMode: "normal",
      bitmapId: bitmapId, 
      position: { x: 0, y: 0 },
      size: { width, height },
      rotation: 0,
      styles: {},
      filters: {},
    };

    const doc: DocumentState = {
      meta: {
        id: projectId,
        name: `Project ${projectId}`,
        width: width,
        height: height,
        createdAt: now,
        updatedAt: now,
      },
      layers: {
        [baseLayer.id]: baseLayer,
      },
      layerOrder: [baseLayer.id],
    };

    setDocument(doc);
    useEditorStore.getState().setActiveLayer(baseLayer.id);
  }, [document, projectId, setDocument]);

  return initDocument;
}
