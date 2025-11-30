// src/core/tools/liquify/liquifyState.ts
let gridX = 0;
let gridY = 0;
let disp: Float32Array | null = null; // displacement map [dx, dy, dx, dy...]

export function startLiquify(w: number, h: number) {
  gridX = w;
  gridY = h;
  disp = new Float32Array(w * h * 2); // dx, dy for each pixel
}

export function getDisplacement() {
  return disp;
}

export function applyDisplacement(dx: number, dy: number, size: number, cx: number, cy: number) {
  if (!disp) return;

  const radius = size / 2;
  const r2 = radius * radius;

  for (let y = cy - radius; y <= cy + radius; y++) {
    for (let x = cx - radius; x <= cx + radius; x++) {
      if (x < 0 || y < 0 || x >= gridX || y >= gridY) continue;

      const dxp = x - cx;
      const dyp = y - cy;
      const d2 = dxp * dxp + dyp * dyp;
      if (d2 > r2) continue;

      const falloff = 1 - d2 / r2;

      const i = (y * gridX + x) * 2;
      disp[i] += dx * falloff;
      disp[i + 1] += dy * falloff;
    }
  }
}

export function clearLiquify() {
  disp = null;
}
