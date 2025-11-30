export function dist(a: {x:number,y:number}, b:{x:number,y:number}) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx*dx + dy*dy);
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
