
export function snapToGuides(val: number, guides: number[], threshold = 6) {
  for (let g of guides) {
    if (Math.abs(val - g) < threshold) {
      return g;
    }
  }
  return null;
}

export function isNear(value: number, guide: number, radius = 5) {
  return Math.abs(value - guide) <= radius;
}
