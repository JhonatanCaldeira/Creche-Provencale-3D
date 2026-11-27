import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { Catalog } from './components/Catalog';
import { DimensionsModal } from './components/DimensionsModal';
import { SelectionBar } from './components/SelectionBar';
import { Stage3D, type StageApi } from './components/Stage3D';
import { ThumbnailBaker } from './components/ThumbnailBaker';
import { createDefaultScene, GRID_CM, historyReducer, initHistory, newUid } from './scene/sceneReducer';
import { exportSceneJson, loadSavedScene, parseScene, saveScene } from './scene/storage';
import type { SceneItem } from './types';

const hbtn =
  'rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-800 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-40';

export default function App() {
  const [initial] = useState(() => loadSavedScene());
  const [history, dispatch] = useReducer(historyReducer, initial ?? createDefaultScene(), initHistory);
  const scene = history.present;
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [showDims, setShowDims] = useState(initial === null); // first launch: ask for dimensions
  const apiRef = useRef<StageApi | null>(null);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Autosave (debounced).
  useEffect(() => {
    const t = setTimeout(() => saveScene(scene), 300);
    return () => clearTimeout(t);
  }, [scene]);

  const selected: SceneItem | null = scene.items.find((i) => i.uid === selectedUid) ?? null;
  const step = scene.snapToGrid ? GRID_CM : 1;

  const addFromCatalog = useCallback(
    (catalogId: string) => {
      const jitter = () => (Math.random() - 0.5) * 6;
      const item: SceneItem = {
        uid: newUid(),
        catalogId,
        x: Math.min(scene.widthCm, Math.max(0, scene.widthCm / 2 + jitter())),
        y: Math.min(scene.depthCm, Math.max(0, scene.depthCm * 0.6 + jitter())),
        scale: 1,
        flipX: false,
        rotationY: 0,
      };
      dispatch({ type: 'addItem', item });
      setSelectedUid(item.uid);
    },
    [scene.widthCm, scene.depthCm],
  );

  const patchSel = (patch: Partial<SceneItem>, transient = false) =>
    selected && dispatch({ type: 'patchItem', uid: selected.uid, patch, transient });

  const nudge = useCallback(
    (dx: number, dy: number) => {
      if (!selected) return;
      dispatch({
        type: 'patchItem',
        uid: selected.uid,
        patch: {
          x: Math.min(scene.widthCm, Math.max(0, selected.x + dx * step)),
          y: Math.min(scene.depthCm, Math.max(0, selected.y + dy * step)),
        },
      });
    },
    [selected, step, scene.widthCm, scene.depthCm],
  );

  const remove = useCallback(() => {
    if (!selected) return;
    dispatch({ type: 'removeItem', uid: selected.uid });
    setSelectedUid(null);
  }, [selected]);

  const duplicate = () => {
    if (!selected) return;
    const copy: SceneItem = {
      ...selected,
      uid: newUid(),
      x: Math.min(scene.widthCm, selected.x + 3),
      y: Math.min(scene.depthCm, selected.y + 1.5),
    };
    dispatch({ type: 'addItem', item: copy });
    setSelectedUid(copy.uid);
  };

  const rotate = (deg: number) => selected && patchSel({ rotationY: selected.rotationY + deg });

  // Keyboard shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        dispatch({ type: e.shiftKey ? 'redo' : 'undo' });
      } else if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        dispatch({ type: 'redo' });
      } else if (selected) {
        const m = e.shiftKey ? 5 : 1;
        if (e.key === 'Delete' || e.key === 'Backspace') remove();
        else if (e.key === 'ArrowLeft') nudge(-m, 0);
        else if (e.key === 'ArrowRight') nudge(m, 0);
        else if (e.key === 'ArrowUp') nudge(0, -m);
        else if (e.key === 'ArrowDown') nudge(0, m);
        else return;
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, nudge, remove]);

  const importJson = async (file: File) => {
    try {
      const parsed = parseScene(JSON.parse(await file.text()));
      if (!parsed) throw new Error('invalid');
      dispatch({ type: 'load', scene: parsed });
      setSelectedUid(null);
    } catch {
      alert("Fichier invalide : impossible d'importer cette crèche.");
    }
  };

  const reset = () => {
    if (!confirm('Réinitialiser le terrain ? Tous les éléments seront retirés.')) return;
    dispatch({ type: 'clearItems' });
    setSelectedUid(null);
    setShowDims(true);
  };

  const count = scene.items.length;

  return (
    <div className="flex h-full flex-col">
      <header className="flex flex-wrap items-center gap-2 border-b border-amber-200 bg-[#fbf6ea] px-4 py-2">
        <h1 className="mr-4 font-serif text-xl font-bold text-amber-900">
          Crèche provençale
          <span className="ml-2 text-xs font-normal text-stone-500">
            {scene.widthCm} × {scene.depthCm} cm · {count} élément{count > 1 ? 's' : ''}
          </span>
        </h1>
        <button className={hbtn} disabled={!history.past.length} onClick={() => dispatch({ type: 'undo' })} title="Ctrl+Z">↶ Annuler</button>
        <button className={hbtn} disabled={!history.future.length} onClick={() => dispatch({ type: 'redo' })} title="Ctrl+Maj+Z">↷ Rétablir</button>
        <button
          className={`${hbtn} ${scene.snapToGrid ? '!border-violet-700 !bg-violet-700 !text-white' : ''}`}
          aria-pressed={scene.snapToGrid}
          onClick={() => dispatch({ type: 'setFlag', key: 'snapToGrid', value: !scene.snapToGrid })}
          title="Aimanter les éléments à la grille"
        >
          ▦ Grille
        </button>
        <button className={hbtn} onClick={() => apiRef.current?.resetView()} title="Revenir à la vue d'origine">⌖ Recentrer</button>
        <button className={hbtn} onClick={() => setShowDims(true)}>Terrain…</button>
        <button className={hbtn} onClick={reset}>Réinitialiser</button>
        <span className="mx-1 h-6 w-px bg-amber-300" />
        <button className={hbtn} onClick={() => exportSceneJson(scene)}>Exporter JSON</button>
        <button className={hbtn} onClick={() => fileRef.current?.click()}>Importer JSON</button>
        <button className={hbtn} onClick={() => apiRef.current?.capturePng()}>Exporter PNG</button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void importJson(f);
            e.target.value = '';
          }}
        />
      </header>

      <div className="border-b border-amber-200 px-4 py-1.5">
        <SelectionBar
          item={selected}
          onFlip={() => selected && patchSel({ flipX: !selected.flipX })}
          onScale={(s) => patchSel({ scale: s })}
          onDuplicate={duplicate}
          onRotate={rotate}
          onDelete={remove}
          onNudge={nudge}
        />
      </div>

      <main className="flex min-h-0 flex-1 flex-col gap-4 p-4 md:flex-row">
        <div className="h-64 shrink-0 md:h-auto md:w-80">
          <Catalog onAdd={addFromCatalog} thumbs={thumbs} />
        </div>
        <section className="min-h-0 flex-1 overflow-auto">
          <Stage3D scene={scene} selectedUid={selectedUid} onSelect={setSelectedUid} dispatch={dispatch} apiRef={apiRef} />
        </section>
      </main>

      <ThumbnailBaker onBaked={(id, url) => setThumbs((t) => ({ ...t, [id]: url }))} />

      {showDims && (
        <DimensionsModal
          scene={scene}
          onClose={() => setShowDims(false)}
          onApply={(widthCm, depthCm, texture) => {
            dispatch({ type: 'setTerrain', widthCm, depthCm, texture });
            setShowDims(false);
          }}
        />
      )}
    </div>
  );
}
