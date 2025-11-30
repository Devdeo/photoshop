// src/app/editor/[projectId]/page.tsx
"use client";

import { useEffect } from "react";
import { useEditorStore } from "@/state/useEditorStore";
import useEditorInit from "@/hooks/useEditorInit";
import { EditorShell } from "@/components/editor/EditorShell";
import { loadAutosave } from "@/core/storage/localAutosave";

export default function EditorPage({
  params,
}: {
  params: { projectId: string };
}) {
  const initDocument = useEditorInit(params.projectId);
  const setDocument = useEditorStore((s) => s.setDocument);

  useEffect(() => {
    const auto = loadAutosave();
    if (auto && auto.doc) {
      console.log("Restoring from autosave...");
      setDocument(auto.doc);
      // Here you would also need to deserialize bitmaps if they were stored as data URLs
    } else {
      initDocument();
    }
  }, [initDocument, setDocument]);

  return <EditorShell projectId={params.projectId} />;
}
