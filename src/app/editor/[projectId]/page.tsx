import { EditorShell } from "@/components/editor/EditorShell";

export default function EditorPage({
  params,
}: {
  params: { projectId: string };
}) {
  return <EditorShell projectId={params.projectId} />;
}
