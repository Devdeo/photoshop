
"use client";

import { useEffect } from "react";
import { saveAutosave } from "@/core/storage/localAutosave";
import { useEditorStore } from "@/state/useEditorStore";
import { saveProjectToList } from "@/core/storage/localProjects";
import { renderDocument } from "@/core/rendering/renderer";

export default function useAutosave() {
  const document = useEditorStore((s) => s.document);

  useEffect(() => {
    if (!document) return;

    const id = setInterval(() => {
      saveAutosave(document);
      
      const canvas = document.createElement("canvas");
      canvas.width = 160;
      canvas.height = (document.meta.height / document.meta.width) * 160;
      const ctx = canvas.getContext("2d")!;
      renderDocument(ctx, document, null, 0);
      const thumbnail = canvas.toDataURL("image/png");

      saveProjectToList(document.meta.id, thumbnail);

    }, 5000); // autosave every 5 seconds

    return () => clearInterval(id);
  }, [document]);
}
