export interface VecPoint {
  x: number;
  y: number;
  cx1: number; // control 1
  cy1: number;
  cx2: number; // control 2
  cy2: number;
  smooth: boolean;
  selected?: boolean;
}

export interface VecPath {
  id: string;
  closed: boolean;
  points: VecPoint[];
}

export interface VecLayer {
  id: string;
  type: "vector";
  name: string;
  visible: boolean;
  opacity: number;
  stroke: string;
  fill: string | null;
  strokeWidth: number;
  paths: VecPath[];
}
