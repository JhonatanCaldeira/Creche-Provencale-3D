import { useState } from 'react';
import { LIMITS } from '../scene/sceneReducer';
import type { SceneState, TextureId } from '../types';

const PRESETS = [
  { w: 80, d: 50 },
  { w: 120, d: 70 },
  { w: 160, d: 90 },
];

const TEXTURES: { id: TextureId; label: string; desc: string; swatch: string }[] = [
  { id: 'mousse', label: 'Mousse & Terre', desc: 'Tapis de mousse et terre brune', swatch: 'linear-gradient(135deg,#6f8f45,#8a6a45)' },
  { id: 'garrigue', label: 'Garrigue', desc: 'Sol sec, thym et lavande', swatch: 'linear-gradient(135deg,#c8ae7e,#8d9a6a)' },
  { id: 'pierre', label: 'Pierre sèche', desc: 'Dalles et cailloux calcaires', swatch: 'linear-gradient(135deg,#9a9588,#c1bcae)' },
];

interface Props {
  scene: SceneState;
  onApply: (w: number, d: number, t: TextureId) => void;
  onClose: () => void;
}

export function DimensionsModal({ scene, onApply, onClose }: Props) {
  const [w, setW] = useState(scene.widthCm);
  const [d, setD] = useState(scene.depthCm);
  const [tex, setTex] = useState<TextureId>(scene.texture);

  const valid = w >= LIMITS.minWidth && w <= LIMITS.maxWidth && d >= LIMITS.minDepth && d <= LIMITS.maxDepth;
  const input = 'w-24 rounded-lg border border-amber-300 px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-violet-300';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true">
      <div className="max-h-full w-full max-w-lg overflow-y-auto rounded-2xl bg-[#fbf6ea] p-6 shadow-2xl">
        <h2 className="font-serif text-2xl text-amber-900">Votre terrain</h2>
        <p className="mt-1 text-sm text-stone-600">Choisissez les dimensions réelles de votre crèche et le sol.</p>

        <h3 className="mt-5 text-sm font-semibold text-stone-800">Dimensions prédéfinies</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.w}
              onClick={() => {
                setW(p.w);
                setD(p.d);
              }}
              className={`rounded-lg border px-3 py-2 text-sm ${
                w === p.w && d === p.d ? 'border-violet-700 bg-violet-700 text-white' : 'border-amber-300 bg-white hover:bg-amber-50'
              }`}
            >
              {p.w} × {p.d} cm
            </button>
          ))}
        </div>

        <h3 className="mt-5 text-sm font-semibold text-stone-800">Dimensions personnalisées</h3>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2">
            Largeur
            <input type="number" className={input} value={w} min={LIMITS.minWidth} max={LIMITS.maxWidth} onChange={(e) => setW(Number(e.target.value))} />
          </label>
          <label className="flex items-center gap-2">
            Profondeur
            <input type="number" className={input} value={d} min={LIMITS.minDepth} max={LIMITS.maxDepth} onChange={(e) => setD(Number(e.target.value))} />
          </label>
          <span className="text-stone-500">cm</span>
        </div>
        {!valid && (
          <p className="mt-2 text-xs text-red-700">
            Largeur : {LIMITS.minWidth}–{LIMITS.maxWidth} cm · Profondeur : {LIMITS.minDepth}–{LIMITS.maxDepth} cm.
          </p>
        )}

        <h3 className="mt-5 text-sm font-semibold text-stone-800">Texture du terrain</h3>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {TEXTURES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTex(t.id)}
              className={`rounded-xl border-2 p-2 text-left ${tex === t.id ? 'border-violet-700' : 'border-transparent bg-white hover:border-amber-300'}`}
              title={t.desc}
            >
              <div className="h-12 rounded-lg" style={{ background: t.swatch }} />
              <div className="mt-1 text-xs font-semibold text-stone-800">{t.label}</div>
            </button>
          ))}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-stone-700 hover:bg-amber-100">
            Annuler
          </button>
          <button
            disabled={!valid}
            onClick={() => onApply(w, d, tex)}
            className="rounded-lg bg-violet-700 px-4 py-2 text-sm font-medium text-white hover:bg-violet-800 disabled:opacity-40"
          >
            Valider
          </button>
        </div>
      </div>
    </div>
  );
}
