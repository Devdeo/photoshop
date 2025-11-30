
"use client";

import { useEffect } from "react";
import { saveAutosave } from "@/core/storage/localAutosave";
import { useEditorStore } from "@/state/useEditorStore";
import { saveProjectToList } from "@/core/storage/localProjects";
import { renderDocument } from "@/core/rendering/renderer";

export default function useAutosave() {
  const editorDocument = useEditorStore((s) => s.document);

  useEffect(() => {
    if (!editorDocument) return;

    const id = setInterval(async () => {
      saveAutosave(editorDocument);
      
      const canvas = document.createElement("canvas");
      canvas.width = 160;
      canvas.height = (editorDocument.meta.height / editorDocument.meta.width) * 160;
      const ctx = canvas.getContext("2d")!;
      await renderDocument(ctx, editorDocument, null, 0);
      const thumbnail = canvas.toDataURL("image/png");

      saveProjectToList(editorDocument.meta.id, thumbnail);

    }, 5000); // autosave every 5 seconds

    return () => clearInterval(id);
  }, [editorDocument]);
}
