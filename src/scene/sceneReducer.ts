import type { SceneItem, SceneState, TextureId } from '../types';

export const LIMITS = { minWidth: 40, maxWidth: 300, minDepth: 30, maxDepth: 200 };
export const GRID_CM = 5;
export const HISTORY_LIMIT = 100;

export function createDefaultScene(): SceneState {
  return {
    version: 1,
    widthCm: 120,
    depthCm: 70,
    texture: 'mousse',
    snapToGrid: false,
    items: [],
  };
}

export interface History {
  past: SceneState[];
  present: SceneState;
  future: SceneState[];
}

export type Action =
  | { type: 'setTerrain'; widthCm: number; depthCm: number; texture: TextureId }
  | { type: 'addItem'; item: SceneItem }
  | { type: 'checkpoint' }
  /** `transient` patches skip history (used while dragging, after a `checkpoint`). */
  | { type: 'patchItem'; uid: string; patch: Partial<Omit<SceneItem, 'uid'>>; transient?: boolean }
  | { type: 'removeItem'; uid: string }
  | { type: 'setFlag'; key: 'snapToGrid'; value: boolean }
  | { type: 'clearItems' }
  | { type: 'load'; scene: SceneState }
  | { type: 'undo' }
  | { type: 'redo' };

export const initHistory = (scene: SceneState): History => ({ past: [], present: scene, future: [] });

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function commit(h: History, next: SceneState): History {
  return { past: [...h.past, h.present].slice(-HISTORY_LIMIT), present: next, future: [] };
}

export function historyReducer(h: History, a: Action): History {
  const s = h.present;
  switch (a.type) {
    case 'setTerrain': {
      const widthCm = clamp(Math.round(a.widthCm), LIMITS.minWidth, LIMITS.maxWidth);
      const depthCm = clamp(Math.round(a.depthCm), LIMITS.minDepth, LIMITS.maxDepth);
      const items = s.items.map((i) => ({ ...i, x: clamp(i.x, 0, widthCm), y: clamp(i.y, 0, depthCm) }));
      return commit(h, { ...s, widthCm, depthCm, texture: a.texture, items });
    }
    case 'addItem':
      return commit(h, { ...s, items: [...s.items, a.item] });
    case 'checkpoint':
      return commit(h, s);
    case 'patchItem': {
      const next = { ...s, items: s.items.map((i) => (i.uid === a.uid ? { ...i, ...a.patch } : i)) };
      return a.transient ? { ...h, present: next } : commit(h, next);
    }
    case 'removeItem':
      return commit(h, { ...s, items: s.items.filter((i) => i.uid !== a.uid) });
    case 'setFlag':
      return { ...h, present: { ...s, [a.key]: a.value } };
    case 'clearItems':
      return commit(h, { ...s, items: [] });
    case 'load':
      return commit(h, a.scene);
    case 'undo': {
      if (!h.past.length) return h;
      const prev = h.past[h.past.length - 1];
      // Keep view flags (grid) stable across undo.
      const restored = { ...prev, snapToGrid: s.snapToGrid };
      return { past: h.past.slice(0, -1), present: restored, future: [s, ...h.future] };
    }
    case 'redo': {
      if (!h.future.length) return h;
      const nxt = h.future[0];
      const restored = { ...nxt, snapToGrid: s.snapToGrid };
      return { past: [...h.past, s], present: restored, future: h.future.slice(1) };
    }
  }
}

export const newUid = () => `i_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
