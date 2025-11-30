// src/core/document/types.ts

export type BlendMode =
  | "normal"
  | "multiply"
  | "screen"
  | "overlay"
  | "softLight"
  | "hardLight";

export type LayerType = "raster" | "vector" | "text" | "group";

export interface BaseLayer {
  id: string;
  name: string;
  type: LayerType;
  visible: boolean;
  opacity: number; // 0–1
  blendMode: BlendMode;
}

export interface RasterLayer extends BaseLayer {
  type: "raster";
  // actual bitmap data will be stored later
  bitmapId: string;
}

export interface VectorLayer extends BaseLayer {
  type: "vector";
  shapes: any[]; // placeholder
}

export interface TextLayer extends BaseLayer {
  type: "text";
  text: string;
  fontSize: number;
  color: string;
}

export interface GroupLayer extends BaseLayer {
  type: "group";
  childrenIds: string[];
}

export type AnyLayer =
  | RasterLayer
  | VectorLayer
  | TextLayer
  | GroupLayer;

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
}
