// src/core/document/types.ts
import type { VecPath } from '@/core/vector/vecTypes';

export type BlendMode =
  | "normal"
  | "multiply"
  | "screen"
  | "overlay"
  | "softLight"
  | "hardLight";

export type LayerType = "raster" | "vector" | "text" | "group" | "adjustment";

export interface LayerMask {
  id: string;
  bitmapId: string; // grayscale bitmap
}

export interface BaseLayer {
  id: string;
  name: string;
  type: LayerType;
  visible: boolean;
  opacity: number; // 0–1
  blendMode: BlendMode;
  position: {
    x: number;
    y: number;
  };
  size: {
    width: number;
    height: number;
  };
  rotation: number; // degrees
  maskId?: string;
}

export interface RasterLayer extends BaseLayer {
  type: "raster";
  bitmapId: string;
}

export interface VecLayer extends BaseLayer {
  type: "vector";
  stroke: string;
  fill: string | null;
  strokeWidth: number;
  paths: VecPath[];
}

export interface TextLayer extends BaseLayer {
  type: "text";
  text: string;
  fontSize: number;
  color: string;
  align: "left" | "center" | "right";
}

export interface GroupLayer extends BaseLayer {
  type: "group";
  childrenIds: string[];
}

export type AnyLayer =
  | RasterLayer
  | TextLayer
  | GroupLayer
  | VecLayer;

export interface DocumentMeta {
  id: string;
  name: string;
  width: number;
  height: number;
  createdAt: number;
  updatedAt: number;
}

export interface DocumentState {
  meta: DocumentMeta;
  layers: Record<string, AnyLayer>;
  layerOrder: string[];
  masks?: Record<string, LayerMask>; // optional
}
