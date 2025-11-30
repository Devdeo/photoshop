// src/core/transform/handleHitTest.ts
export function hitTestTransformHandles(mouseX: number, mouseY: number, box: {x: number, y:number}[], zoom: number) {
  const handles = {
    nw: box[0],
    ne: box[1],
    se: box[2],
    sw: box[3],
  };

  const hitRadius = 12 / zoom; // Make handles easier to click when zoomed out

  for (const [id, pos] of Object.entries(handles)) {
    const dx = mouseX - pos.x;
    const dy = mouseY - pos.y;
    if (dx * dx + dy * dy < hitRadius * hitRadius) {
      return id;
    }
  }
  
  // Rotation handle check (slightly outside the top right corner)
  const rotHandleDist = 30 / zoom;
  const edgeVector = { x: box[1].x - box[0].x, y: box[1].y - box[0].y };
  const edgeLength = Math.hypot(edgeVector.x, edgeVector.y);
  const normalizedEdge = { x: edgeVector.x / edgeLength, y: edgeVector.y / edgeLength };
  // Perpendicular vector
  const perpVector = { x: -normalizedEdge.y, y: normalizedEdge.x };

  const rotHandlePos = {
      x: box[1].x + perpVector.x * rotHandleDist,
      y: box[1].y + perpVector.y * rotHandleDist,
  };

  const rotDx = mouseX - rotHandlePos.x;
  const rotDy = mouseY - rotHandlePos.y;
  if (rotDx * rotDx + rotDy * rotDy < hitRadius * hitRadius) {
      return 'rotate';
  }


  return null;
}
