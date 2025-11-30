// src/core/performance/throttle.ts
export function throttleAnimationFrame(fn: () => void) {
  let ticking = false;

  return () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        fn();
        ticking = false;
      });
    }
  };
}
