// src/core/blend/blendModes.ts

/**
 * All blend functions operate on normalized (0-1) channel values.
 */

// Normal
export const normal = (s: number, b: number) => s;

// Darken
export const darken = (s: number, b: number) => Math.min(s, b);

// Multiply
export const multiply = (s: number, b: number) => s * b;

// Color Burn
export const colorBurn = (s: number, b: number) => {
  if (s === 0) return 0;
  return 1 - Math.min(1, (1 - b) / s);
};

// Linear Burn
export const linearBurn = (s: number, b: number) => Math.max(0, s + b - 1);

// Lighten
export const lighten = (s: number, b: number) => Math.max(s, b);

// Screen
export const screen = (s: number, b: number) => 1 - (1 - s) * (1 - b);

// Color Dodge
export const colorDodge = (s: number, b: number) => {
  if (s === 1) return 1;
  return Math.min(1, b / (1 - s));
};

// Linear Dodge (Add)
export const linearDodge = (s: number, b: number) => Math.min(1, s + b);

// Overlay
export const overlay = (s: number, b: number) =>
  b < 0.5 ? 2 * s * b : 1 - 2 * (1 - s) * (1 - b);

// Soft Light
export const softLight = (s: number, b: number) =>
  s < 0.5
    ? b - (1 - 2 * s) * b * (1 - b)
    : b + (2 * s - 1) * ((b < 0.25 ? ((16 * b - 12) * b + 4) * b : Math.sqrt(b)) - b);

// Hard Light
export const hardLight = (s: number, b: number) => overlay(b, s);

// Difference
export const difference = (s: number, b: number) => Math.abs(s - b);

// Exclusion
export const exclusion = (s: number, b: number) => s + b - 2 * s * b;

// --- HSL Blending Helpers ---
function rgbToHsl(r: number, g: number, b: number) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h, s, l };
}

function hslToRgb(h: number, s: number, l: number) {
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return { r, g, b };
}

function setLuminosity(sRGB: {r: number, g: number, b: number}, bLum: number) {
    const {h, s} = rgbToHsl(sRGB.r, sRGB.g, sRGB.b);
    return hslToRgb(h, s, bLum);
}

function setSaturation(sRGB: {r: number, g: number, b: number}, bSat: number) {
    const {h, l} = rgbToHsl(sRGB.r, sRGB.g, sRGB.b);
    return hslToRgb(h, bSat, l);
}

function setHue(sRGB: {r: number, g: number, b: number}, bHue: number) {
    const {s, l} = rgbToHsl(sRGB.r, sRGB.g, sRGB.b);
    return hslToRgb(bHue, s, l);
}


// --- HSL Blend Mode Implementations ---

export const hue = (sRGB: {r: number, g: number, b: number}, bRGB: {r: number, g: number, b: number}) => {
    const { h: bHue } = rgbToHsl(bRGB.r, bRGB.g, bRGB.b);
    return setHue(sRGB, bHue);
};

export const saturation = (sRGB: {r: number, g: number, b: number}, bRGB: {r: number, g: number, b: number}) => {
    const { s: bSat } = rgbToHsl(bRGB.r, bRGB.g, bRGB.b);
    return setSaturation(sRGB, bSat);
};

export const color = (sRGB: {r: number, g: number, b: number}, bRGB: {r: number, g: number, b: number}) => {
    const { l: bLum } = rgbToHsl(bRGB.r, bRGB.g, bRGB.b);
    return setLuminosity(sRGB, bLum);
};

export const luminosity = (sRGB: {r: number, g: number, b: number}, bRGB: {r: number, g: number, b: number}) => {
    const { l: sLum } = rgbToHsl(sRGB.r, sRGB.g, sRGB.b);
    return setLuminosity(bRGB, sLum);
};
