// src/core/rendering/blend.ts
import type { BlendMode } from '../document/types';
import * as modes from '../blend/blendModes';

type RGB = { r: number, g: number, b: number };

export function blendPixel(source: RGB, backdrop: RGB, mode: BlendMode, opacity: number): RGB {
  if (opacity === 0) return backdrop;

  let blended: RGB;

  switch (mode) {
    case 'normal':
      blended = modes.normal(source, backdrop);
      break;
    case 'multiply':
      blended = {
        r: modes.multiply(source.r, backdrop.r),
        g: modes.multiply(source.g, backdrop.g),
        b: modes.multiply(source.b, backdrop.b),
      };
      break;
    case 'screen':
        blended = {
            r: modes.screen(source.r, backdrop.r),
            g: modes.screen(source.g, backdrop.g),
            b: modes.screen(source.b, backdrop.b),
        };
        break;
    case 'overlay':
        blended = {
            r: modes.overlay(source.r, backdrop.r),
            g: modes.overlay(source.g, backdrop.g),
            b: modes.overlay(source.b, backdrop.b),
        };
        break;
    case 'softLight':
        blended = {
            r: modes.softLight(source.r, backdrop.r),
            g: modes.softLight(source.g, backdrop.g),
            b: modes.softLight(source.b, backdrop.b),
        };
        break;
    case 'hardLight':
        blended = {
            r: modes.hardLight(source.r, backdrop.r),
            g: modes.hardLight(source.g, backdrop.g),
            b: modes.hardLight(source.b, backdrop.b),
        };
        break;
    case 'difference':
        blended = {
            r: modes.difference(source.r, backdrop.r),
            g: modes.difference(source.g, backdrop.g),
            b: modes.difference(source.b, backdrop.b),
        };
        break;
    case 'exclusion':
        blended = {
            r: modes.exclusion(source.r, backdrop.r),
            g: modes.exclusion(source.g, backdrop.g),
            b: modes.exclusion(source.b, backdrop.b),
        };
        break;
    case 'darken':
        blended = {
            r: modes.darken(source.r, backdrop.r),
            g: modes.darken(source.g, backdrop.g),
            b: modes.darken(source.b, backdrop.b),
        };
        break;
    case 'lighten':
        blended = {
            r: modes.lighten(source.r, backdrop.r),
            g: modes.lighten(source.g, backdrop.g),
            b: modes.lighten(source.b, backdrop.b),
        };
        break;
    case 'colorBurn':
        blended = {
            r: modes.colorBurn(source.r, backdrop.r),
            g: modes.colorBurn(source.g, backdrop.g),
            b: modes.colorBurn(source.b, backdrop.b),
        };
        break;
    case 'colorDodge':
        blended = {
            r: modes.colorDodge(source.r, backdrop.r),
            g: modes.colorDodge(source.g, backdrop.g),
            b: modes.colorDodge(source.b, backdrop.b),
        };
        break;
    case 'linearBurn':
        blended = {
            r: modes.linearBurn(source.r, backdrop.r),
            g: modes.linearBurn(source.g, backdrop.g),
            b: modes.linearBurn(source.b, backdrop.b),
        };
        break;
    case 'linearDodge':
        blended = {
            r: modes.linearDodge(source.r, backdrop.r),
            g: modes.linearDodge(source.g, backdrop.g),
            b: modes.linearDodge(source.b, backdrop.b),
        };
        break;
    case 'hue':
        blended = modes.hue(source, backdrop);
        break;
    case 'saturation':
        blended = modes.saturation(source, backdrop);
        break;
    case 'color':
        blended = modes.color(source, backdrop);
        break;
    case 'luminosity':
        blended = modes.luminosity(source, backdrop);
        break;
    default:
      blended = source;
  }
  
  // Apply opacity
  return {
    r: backdrop.r * (1 - opacity) + blended.r * opacity,
    g: backdrop.g * (1 - opacity) + blended.g * opacity,
    b: backdrop.b * (1 - opacity) + blended.b * opacity,
  };
}
