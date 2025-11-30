// src/hooks/useEditorInit.ts
"use client";

import { useEffect } from "react";
import { useEditorStore } from "@/state/useEditorStore";
import type {
  DocumentState,
  RasterLayer,
} from "@/core/document/types";

export default function useEditorInit(projectId: string) {
  const document = useEditorStore((s) => s.document);
  const setDocument = useEditorStore((s) => s.setDocument);

  useEffect(() => {
    if (document) return;

    const now = Date.now();

    const baseLayer: RasterLayer = {
      id: "layer-1",
      name: "Background",
      type: "raster",
      visible: true,
      opacity: 1,
      blendMode: "normal",
      bitmapId: "background-bitmap", // placeholder
      position: { x: 0, y: 0 },
    };

    const doc: DocumentState = {
      meta: {
        id: projectId,
        name: `Project ${projectId}`,
        width: 1280,
        height: 720,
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
}
