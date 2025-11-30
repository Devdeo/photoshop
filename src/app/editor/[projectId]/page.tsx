// src/app/editor/[projectId]/page.tsx
"use client";

import { useEffect } from "react";
import { useEditorStore } from "@/state/useEditorStore";
import useEditorInit from "@/hooks/useEditorInit";
import { EditorShell } from "@/components/editor/EditorShell";
import { loadAutosave } from "@/core/storage/localAutosave";
import { setBitmap } from "@/core/rendering/bitmapStore";
import { useHistoryStore } from "@/state/useHistoryStore";
import { registerTools } from "@/core/tools/registry";

export default function EditorPage({
  params,
}: {
  params: { projectId: string };
}) {
  const initDocument = useEditorInit(params.projectId);
  const setDocument = useEditorStore((s) => s.setDocument);
  const pushHistory = useHistoryStore(s => s.pushHistory);

  useEffect(() => {
    registerTools(); // Initialize all tools
    
    const auto = loadAutosave();
    if (auto && auto.doc) {
      console.log("Restoring from autosave...");
      
      // deserialize bitmaps
      if (auto.bitmaps) {
        Object.entries(auto.bitmaps).forEach(([id, dataUrl]) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement("canvas");
canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext("2d")!;
            ctx.drawImage(img, 0, 0);
            const imageData = ctx.getImageData(0, 0, img.width, img.height);
            setBitmap(id, imageData);
            useEditorStore.getState().setDocument(auto.doc); // force rerender
          };
          img.src = dataUrl;
        });
      }

      setDocument(auto.doc);
      pushHistory("Load Autosave");
    } else {
      initDocument();
      pushHistory("New Document");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <EditorShell projectId={params.projectId} />;
}
