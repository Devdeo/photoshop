let cropBox: {x: number, y: number, width: number, height: number} | null = null;

export function startCrop(w: number, h: number) {
  const margin = 50;
  cropBox = {
    x: margin,
    y: margin,
    width: w - margin * 2,
    height: h - margin * 2,
  };
}

export function getCropBox() {
  return cropBox;
}

export function moveCrop(dx: number, dy: number) {
  if (!cropBox) return;
  cropBox.x += dx;
  cropBox.y += dy;
}

export function resizeCrop(handle: string, dx: number, dy: number) {
  if (!cropBox) return;

  let c = { ...cropBox };

  switch (handle) {
    case "nw":
      c.x += dx;
      c.y += dy;
      c.width -= dx;
      c.height -= dy;
      break;
    case "ne":
      c.y += dy;
      c.width += dx;
      c.height -= dy;
      break;
    case "se":
      c.width += dx;
      c.height += dy;
      break;
    case "sw":
      c.x += dx;
      c.width -= dx;
      c.height += dy;
      break;
  }

  c.width = Math.max(50, c.width);
  c.height = Math.max(50, c.height);

  cropBox = c;
}

export function clearCrop() {
  cropBox = null;
}
