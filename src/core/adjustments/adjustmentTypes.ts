
export interface AdjustmentLayer {
  id: string;
  type: "adjustment";
  name: string;
  visible: boolean;
  opacity: number; // 0–1
  blendMode: "normal";
  position: { x: number, y: number };

  // adjustment parameters
  brightness: number; // -1 to +1
  contrast: number;   // -1 to +1
  exposure: number;   // -1 to +1
  saturation: number; // -1 to +1
}
