// src/core/raster/painting/brushUtils.ts

// Soft & hard brush masks
export function brushMask(
  radius: number,
  hardness: number, // 0 = soft, 1 = hard
  dx: number,
  dy: number
) {
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist > radius) return 0;

  if (hardness === 1) {
    return dist <= radius ? 1 : 0;
  }

  // Avoid division by zero or invalid exponent
  if (hardness <= 0) {
    hardness = 0.01;
  }

  const t = dist / radius;
  // Using a power function for falloff. A simpler linear falloff could also work.
  // Example: return 1 - t;
  // The power function gives more control via the hardness parameter.
  return Math.pow(1 - t, 1 / (1 - hardness) / 2);
}
