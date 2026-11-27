import { CATALOG_BY_ID } from '../data/catalog';
import type { SceneItem, SceneState, TextureId } from '../types';
import { LIMITS } from './sceneReducer';

// New key: scenes saved by the former 2.5D version are not compatible with the 3D engine.
const KEY = 'creche-provencale:scene3d:v1';
const TEXTURES: TextureId[] = ['mousse', 'garrigue', 'pierre'];

const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Validates untrusted JSON (localStorage or imported file). Returns null if unusable. */
export function parseScene(raw: unknown): SceneState | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (r.version !== 1 || !Array.isArray(r.items)) return null;
  const widthCm = clamp(num(r.widthCm, 120), LIMITS.minWidth, LIMITS.maxWidth);
  const depthCm = clamp(num(r.depthCm, 70), LIMITS.minDepth, LIMITS.maxDepth);
  const items: SceneItem[] = [];
  r.items.forEach((it, idx) => {
    if (!it || typeof it !== 'object') return;
    const o = it as Record<string, unknown>;
    if (typeof o.catalogId !== 'string' || !CATALOG_BY_ID.has(o.catalogId)) return;
    items.push({
      uid: typeof o.uid === 'string' ? o.uid : `imp_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      catalogId: o.catalogId,
      x: clamp(num(o.x, widthCm / 2), 0, widthCm),
      y: clamp(num(o.y, depthCm / 2), 0, depthCm),
      scale: clamp(num(o.scale, 1), 0.3, 3),
      flipX: o.flipX === true,
      rotationY: num(o.rotationY, 0),
    });
  });
  return {
    version: 1,
    widthCm,
    depthCm,
    texture: TEXTURES.includes(r.texture as TextureId) ? (r.texture as TextureId) : 'mousse',
    snapToGrid: r.snapToGrid === true,
    items,
  };
}

export function loadSavedScene(): SceneState | null {
  try {
    const txt = localStorage.getItem(KEY);
    return txt ? parseScene(JSON.parse(txt)) : null;
  } catch {
    return null;
  }
}

export function saveScene(scene: SceneState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(scene));
  } catch {
    /* quota or private mode: autosave is best-effort */
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportSceneJson(scene: SceneState): void {
  downloadBlob(new Blob([JSON.stringify(scene, null, 2)], { type: 'application/json' }), 'creche-provencale.json');
}
