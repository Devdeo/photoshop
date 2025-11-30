// src/core/rendering/renderer.ts

import type { DocumentState } from "@/core/document/types";

export function renderDocument(
  ctx: CanvasRenderingContext2D,
  document: DocumentState | null
) {
  const { canvas } = ctx;

  // Background pattern
  ctx.fillStyle = "#3a3a3a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (!document) {
    ctx.fillStyle = "#9ca3af";
    ctx.font = "14px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(
      "No document loaded",
      canvas.width / 2,
      canvas.height / 2
    );
    return;
  }

  // Placeholder: show document name + size
  ctx.fillStyle = "#e5e7eb";
  ctx.font = "16px system-ui";
  ctx.textAlign = "center";
  ctx.fillText(document.meta.name, canvas.width / 2, 40);

  ctx.font = "12px system-ui";
  ctx.fillStyle = "#d1d5db";
  ctx.fillText(
    `${document.meta.width} x ${document.meta.height}`,
    canvas.width / 2,
    60
  );
}
