import * as THREE from 'three';
import type { TextureId } from '../types';

type Kind = 'blob' | 'slab' | 'tuft';
interface Layer {
  colors: string[];
  size: [number, number]; // cm
  density: number;
  kind: Kind;
}

export const THEMES: Record<TextureId, { base: [string, string]; edge: string; layers: Layer[] }> = {
  mousse: {
    base: ['#587a38', '#6f8f45'],
    edge: '#5b4630',
    layers: [
      { colors: ['#8aa857', '#7b9a4a', '#a5bb6a'], size: [1.5, 4], density: 1.1, kind: 'blob' },
      { colors: ['#8a6a45', '#7a5a38', '#9a7a52'], size: [1.5, 4.5], density: 0.5, kind: 'blob' },
      { colors: ['#a7a395', '#8f8b7d', '#bdb9ab'], size: [0.8, 1.8], density: 0.4, kind: 'slab' },
    ],
  },
  garrigue: {
    base: ['#b09462', '#c8ae7e'],
    edge: '#7a5c38',
    layers: [
      { colors: ['#8d9a6a', '#77855a', '#a1ac7c'], size: [1.2, 3], density: 0.8, kind: 'tuft' },
      { colors: ['#d8c496', '#bba070', '#a88c5c'], size: [1.5, 4], density: 0.7, kind: 'blob' },
      { colors: ['#9c88b8', '#b39ac9'], size: [0.5, 1], density: 0.35, kind: 'tuft' },
      { colors: ['#cfcabb', '#aaa597'], size: [0.8, 1.8], density: 0.35, kind: 'slab' },
    ],
  },
  pierre: {
    base: ['#827e72', '#9a9588'],
    edge: '#4f4b42',
    layers: [
      { colors: ['#b2ad9f', '#a29d90', '#c1bcae'], size: [3, 6], density: 0.55, kind: 'slab' },
      { colors: ['#6f6b60', '#7d796d'], size: [1, 2.4], density: 0.5, kind: 'slab' },
      { colors: ['#7f9a5a', '#6f8a4c'], size: [1, 2.5], density: 0.25, kind: 'blob' },
    ],
  },
};

const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Paints a top-down ground texture (top of image = back of the terrain). Deterministic per size/theme. */
export function makeTerrainTexture(widthCm: number, depthCm: number, id: TextureId): THREE.CanvasTexture {
  const theme = THEMES[id];
  const ppc = Math.min(14, 2048 / Math.max(widthCm, depthCm));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(widthCm * ppc);
  canvas.height = Math.round(depthCm * ppc);
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, theme.base[0]);
  g.addColorStop(1, theme.base[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const rnd = mulberry32(Math.round(widthCm) * 1009 + Math.round(depthCm) * 31 + id.length);
  const area = (widthCm * depthCm) / 100;
  for (const layer of theme.layers) {
    const n = Math.min(1600, Math.round(layer.density * area * 2.5));
    for (let i = 0; i < n; i++) {
      const x = rnd() * canvas.width;
      const y = rnd() * canvas.height;
      const r = (layer.size[0] + rnd() * (layer.size[1] - layer.size[0])) * ppc;
      ctx.fillStyle = layer.colors[Math.floor(rnd() * layer.colors.length)];
      ctx.globalAlpha = 0.85;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rnd() * Math.PI);
      if (layer.kind === 'blob') {
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (layer.kind === 'slab') {
        ctx.beginPath();
        ctx.roundRect(-r, -r * 0.6, r * 2, r * 1.2, r * 0.3);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(-r, r * 0.5);
        ctx.lineTo(0, -r);
        ctx.lineTo(r, r * 0.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
