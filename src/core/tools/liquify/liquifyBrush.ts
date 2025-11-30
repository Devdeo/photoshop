// src/core/tools/liquify/liquifyBrush.ts
export const LiquifyMode = {
  PUSH: "push",
  PINCH: "pinch",
  EXPAND: "expand",
  TWIRL: "twirl",
} as const;

export function liquifyOperation(mode: string, dx: number, dy: number) {
  switch (mode) {
    case LiquifyMode.PUSH:
      return { dx, dy };

    case LiquifyMode.PINCH:
      return { dx: -dx * 0.5, dy: -dy * 0.5 };

    case LiquifyMode.EXPAND:
      return { dx: dx * 0.5, dy: dy * 0.5 };

    case LiquifyMode.TWIRL:
      return {
        dx: dy * 0.4,
        dy: -dx * 0.4,
      };

    default:
      return { dx, dy };
  }
}
