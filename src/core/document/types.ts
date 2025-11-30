// src/core/document/types.ts
import type { VecLayer } from '@/core/vector/vecTypes';
import type { AdjustmentLayer } from '@/core/adjustments/adjustmentTypes';

export type BlendMode =
  | "normal"
  | "multiply"
  | "screen"
  | "overlay"
  | "darken"
  | "lighten"
  | "colorDodge"
  | "colorBurn"
  | "hardLight"
  | "softLight"
  | "difference"
  | "exclusion"
  | "hue"
  | "saturation"
  | "color"
  | "luminosity"
  | "linearBurn"
  | "linearDodge";

export type LayerType = "raster" | "vector" | "text" | "group" | "adjustment" | "smartobject";

export interface LayerMask {
  id: string;
  bitmapId: string; // grayscale bitmap
  feather?: number; // feather radius
  density?: number; // 0-1
}

export interface LayerStyles {
  dropShadow?: {
    enabled: boolean;
    color: string;
    opacity: number;
    angle: number;
    distance: number;
    blur: number;
    spread: number;
  };

  stroke?: {
    enabled: boolean;
    color: string;
    size: number;
    position: "inside" | "center" | "outside";
  };

  outerGlow?: {
    enabled: boolean;
    color: string;
    opacity: number;
    size: number;
  };

  innerGlow?: {
    enabled: boolean;
    color: string;
    opacity: number;
    size: number;
  };

  innerShadow?: {
    enabled: boolean;
    color: string;
    opacity: number;
    angle: number;
    distance: number;
    blur: number;
  };

  gradientOverlay?: {
    enabled: boolean;
    angle: number;
    colors: { offset: number; color: string }[];
    opacity: number;
  };
}

export interface LayerFilters {
  gaussian?: {
    enabled: boolean;
    radius: number; // px
  };
  motion?: {
    enabled: boolean;
    angle: number;
    distance: number;
  };
  box?: {
    enabled: boolean;
    size: number;
  };
}


export interface BaseLayer {
  id:string;
  name: string;
  type: LayerType;
  visible: boolean;
  opacity: number; // 0–1
  fillOpacity?: number; // 0-1, affects base content but not all styles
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
  styles?: LayerStyles;
  filters?: LayerFilters;
}

export interface RasterLayer extends BaseLayer {
  type: "raster";
  bitmapId: string;
}

export interface TextLayer extends BaseLayer {
  type: "text";
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: "normal" | "bold";
  fontStyle: "normal" | "italic";
  color: string;
  align: "left" | "center" | "right";
  lineHeight: number;      // e.g. 1.2, 1.5
  letterSpacing: number;   // px
}

export interface GroupLayer extends BaseLayer {
  type: "group";
  childrenIds: string[];
  collapsed: boolean;
}

export interface SmartObjectLayer extends BaseLayer {
  type: "smartobject";
  sourceDoc: DocumentState;
}


export type AnyLayer =
  | RasterLayer
  | TextLayer
  | GroupLayer
  | VecLayer
  | AdjustmentLayer
  | SmartObjectLayer;

export interface DocumentMeta {
  id: string;
  name: string;
  width: number;
  height: number;
  createdAt: number;
  updatedAt: number;
  colorSpace?: 'sRGB' | 'linear';
}

export interface DocumentState {
  meta: DocumentMeta;
  layers: Record<string, AnyLayer>;
  layerOrder: string[];
  masks?: Record<string, LayerMask>; // optional
}
