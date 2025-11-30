
export function hitTestTransformHandles(mouseX: number, mouseY: number, box: {x: number, y:number}[]) {
  const handles = [
    { id: "nw", x: box[0].x, y: box[0].y },
    { id: "ne", x: box[1].x, y: box[1].y },
    { id: "se", x: box[2].x, y: box[2].y },
    { id: "sw", x: box[3].x, y: box[3].y },
    { id: "rotate", x: box[1].x, y: box[1].y - 30 },
  ];

  const hitRadius = 12;

  for (const h of handles) {
    const dx = mouseX - h.x;
    const dy = mouseY - h.y;
    if (dx * dx + dy * dy < hitRadius * hitRadius) {
      return h.id;
    }
  }
  return null;
}
